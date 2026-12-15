
export async function onRequestGet({ request, env }) {
  try {
    let voterId = request.headers
      .get("Cookie")
      ?.match(/lfs_voter=([a-f0-9-]+)/)?.[1];

    const isNewVoter = !voterId;

    if (isNewVoter) {
      voterId = crypto.randomUUID().replaceAll("-", "");
    }

    const round = await env.DB.prepare(`
      SELECT id, round_number, starts_at, ends_at
      FROM game_rounds
      WHERE status = 'active'
        AND ends_at > datetime('now')
      ORDER BY round_number DESC
      LIMIT 1
    `).first();

    let result;

    if (round) {
      result = await env.DB.prepare(`
        SELECT
          f.id,
          f.name,
          COUNT(rv.voter_id) AS votes
        FROM factions f
        LEFT JOIN game_round_votes rv
          ON rv.faction_id = f.id
          AND rv.round_id = ?
        GROUP BY f.id, f.name
        ORDER BY votes DESC, f.name ASC
      `).bind(round.id).all();
    } else {
      result = await env.DB.prepare(`
        SELECT id, name, 0 AS votes
        FROM factions
        ORDER BY name ASC
      `).all();
    }

    let previousVote = null;

    if (round) {
      const vote = await env.DB.prepare(`
        SELECT faction_id
        FROM game_round_votes
        WHERE round_id = ? AND voter_id = ?
      `).bind(round.id, voterId).first();

      previousVote = vote?.faction_id || null;
    }

    return new Response(JSON.stringify({
      factions: result.results,
      previousVote,
      round
    }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        ...(isNewVoter
          ? {
              "Set-Cookie": `lfs_voter=${voterId}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`
            }
          : {})
      }
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: "Unable to load factions.",
      details: error.message
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
