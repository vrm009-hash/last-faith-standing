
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

export async function onRequestPost({ request, env }) {
  try {
    const voterId = request.headers
      .get("Cookie")
      ?.match(/lfs_voter=([a-f0-9-]+)/)?.[1];

    if (!voterId) {
      return new Response(
        JSON.stringify({
          error: "Please refresh the page and try again.",
          details: "Voter cookie is missing."
        }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const body = await request.json();
    const factionId = body.factionId;

    if (!ALLOWED_FACTIONS.includes(factionId)) {
      return new Response(
        JSON.stringify({ error: "Invalid faction." }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const faction = await env.DB.prepare(
      "SELECT id FROM factions WHERE id = ?"
    ).bind(factionId).first();

    if (!faction) {
      return new Response(
        JSON.stringify({ error: "Faction not found." }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const result = await env.DB.prepare(
      "INSERT OR IGNORE INTO votes (voter_id, faction_id) VALUES (?, ?)"
    ).bind(voterId, factionId).run();

    if (result.meta.changes === 0) {
      return new Response(
        JSON.stringify({ error: "You have already voted." }),
        {
          status: 409,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    await env.DB.prepare(
      "UPDATE factions SET votes = votes + 1 WHERE id = ?"
    ).bind(factionId).run();

    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Unable to submit your vote.",
        details: error.message || String(error)
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}
