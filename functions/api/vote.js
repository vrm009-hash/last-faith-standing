
const ALLOWED_FACTIONS = [
  "christianity",
  "islam",
  "hinduism",
  "buddhism",
  "sikhism",
  "judaism",
  "jainism",
  "shinto",
  "taoism"
];

export async function onRequest({ request, env }) {
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Only POST requests are allowed." }),
      {
        status: 405,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  try {
    const voterId = request.headers
      .get("Cookie")
      ?.match(/lfs_voter=([a-f0-9-]+)/)?.[1];

    if (!voterId) {
      return new Response(
        JSON.stringify({ error: "Voter cookie missing. Refresh the page." }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await request.json();
    const factionId = body.factionId;

    if (!ALLOWED_FACTIONS.includes(factionId)) {
      return new Response(
        JSON.stringify({ error: "Invalid faction." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const faction = await env.DB.prepare(
      "SELECT id FROM factions WHERE id = ?"
    ).bind(factionId).first();

    if (!faction) {
      return new Response(
        JSON.stringify({ error: "Faction not found." }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    const round = await env.DB.prepare(`
      SELECT id, round_number
      FROM game_rounds
      WHERE status = 'active'
        AND ends_at > datetime('now')
      ORDER BY round_number DESC
      LIMIT 1
    `).first();

    if (!round) {
      return new Response(
        JSON.stringify({ error: "No active round is available." }),
        { status: 409, headers: { "Content-Type": "application/json" } }
      );
    }

    const result = await env.DB.prepare(`
      INSERT OR IGNORE INTO game_round_votes
      (round_id, voter_id, faction_id)
      VALUES (?, ?, ?)
    `).bind(round.id, voterId, factionId).run();

    if (result.meta.changes === 0) {
      return new Response(
        JSON.stringify({ error: "You have already voted this round." }),
        { status: 409, headers: { "Content-Type": "application/json" } }
      );
    }

    await env.DB.prepare(`
      UPDATE factions
      SET votes = votes + 1
      WHERE id = ?
    `).bind(factionId).run();

    return new Response(
      JSON.stringify({
        success: true,
        roundNumber: round.round_number,
        factionId
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Voting failed.",
        details: error.message || String(error)
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}
