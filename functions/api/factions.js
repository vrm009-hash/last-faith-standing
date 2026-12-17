
export async function onRequestGet({ request, env }) {
  try {
    let voterId = request.headers
      .get("Cookie")
      ?.match(/lfs_voter=([a-f0-9-]+)/)?.[1];

    const isNewVoter = !voterId;

    if (isNewVoter) {
      voterId = crypto.randomUUID().replaceAll("-", "");
    }

    const championship = await env.DB.prepare(`
      SELECT id, championship_number, status, started_at
      FROM game_championships
      WHERE status = 'active'
      ORDER BY championship_number DESC
      LIMIT 1
    `).first();

    const latestChampion = await env.DB.prepare(`
      SELECT
        c.id,
        c.championship_number,
        c.completed_at,
        f.name
      FROM game_championships c
      JOIN factions f ON f.id = c.champion_faction_id
      WHERE c.status = 'completed'
        AND c.champion_faction_id IS NOT NULL
      ORDER BY c.championship_number DESC
      LIMIT 1
    `).first();

    let round = null;

    if (championship) {
      round = await env.DB.prepare(`
        SELECT id, round_number, starts_at, ends_at, championship_id
        FROM game_rounds
        WHERE championship_id = ?
          AND status = 'active'
          AND starts_at <= datetime('now')
          AND ends_at > datetime('now')
        ORDER BY round_number DESC
        LIMIT 1
      `).bind(championship.id).first();
    }

    const result = await env.DB.prepare(`
      SELECT f.id, f.name, COUNT(rv.voter_id) AS votes
      FROM factions f
      LEFT JOIN game_round_votes rv
        ON rv.faction_id = f.id AND rv.round_id = ?
      WHERE ? IS NOT NULL
        AND NOT EXISTS (
          SELECT 1
          FROM faction_eliminations e
          WHERE e.faction_id = f.id
            AND e.championship_id = ?
        )
      GROUP BY f.id, f.name
      ORDER BY votes DESC, f.name ASC
    `).bind(
      round?.id || -1,
      championship?.id || null,
      championship?.id || null
    ).all();

    const eliminatedResult = championship
      ? await env.DB.prepare(`
          SELECT
            f.id,
            f.name,
            e.votes_at_elimination,
            e.eliminated_at,
            e.tie_break_details,
            r.round_number
          FROM faction_eliminations e
          JOIN factions f ON f.id = e.faction_id
          JOIN game_rounds r ON r.id = e.round_id
          WHERE e.championship_id = ?
          ORDER BY e.id ASC
        `).bind(championship.id).all()
      : { results: [] };

    let previousVote = null;

    if (round) {
      const vote = await env.DB.prepare(`
        SELECT faction_id
        FROM game_round_votes
        WHERE round_id = ? AND voter_id = ?
      `).bind(round.id, voterId).first();

      previousVote = vote?.faction_id || null;
    }

    const headers = {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    };

    if (isNewVoter) {
      headers["Set-Cookie"] =
        `lfs_voter=${voterId}; Path=/; Max-Age=31536000; Secure; SameSite=Lax`;
    }

    return new Response(JSON.stringify({
      factions: result.results || [],
      eliminatedFactions: eliminatedResult.results || [],
      previousVote,
      round: round || null,
      championship: championship || null,
      latestChampion: latestChampion || null
    }), { headers });

  } catch (error) {
    return new Response(JSON.stringify({
      error: "Unable to load factions",
      details: error.message
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
