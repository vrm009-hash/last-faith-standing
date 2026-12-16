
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

    const faction = await env.DB.prepare(`
      SELECT f.id
      FROM factions f
      WHERE f.id = ?
        AND NOT EXISTS (
          SELECT 1
          FROM faction_eliminations e
          WHERE e.faction_id = f.id
        )
    `).bind(factionId).first();

    if (!faction) {
      return new Response(
        JSON.stringify({
          error: "This faction has been eliminated or does not exist."
        }),
        {
          status: 409,
          headers: { "Content-Type": "application/json" }
        }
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
        {
          status: 409,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const result = await env.DB.prepare(`
      INSERT OR IGNORE INTO game_round_votes
        (round_id, voter_id, faction_id)
      SELECT ?, ?, ?
      WHERE EXISTS (
        SELECT 1
        FROM factions f
        WHERE f.id = ?
          AND NOT EXISTS (
            SELECT 1
            FROM faction_eliminations e
            WHERE e.faction_id = f.id
          )
      )
    `).bind(
      round.id,
      voterId,
      factionId,
      factionId
    ).run();

    if (result.meta.changes === 0) {
      return new Response(
        JSON.stringify({
          error: "You have already voted this round, or this faction is no longer available."
        }),
        {
          status: 409,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const countryCode = request.cf?.country;

    // Keep the existing unique-voter country tracking.
    try {
      if (
        typeof countryCode === "string" &&
        /^[A-Z]{2}$/.test(countryCode) &&
        countryCode !== "XX"
      ) {
        await env.DB.prepare(`
          INSERT OR IGNORE INTO voter_countries
            (voter_id, country_code)
          VALUES (?, ?)
        `).bind(voterId, countryCode).run();
      }
    } catch (countryError) {
      console.error("Country tracking failed:", countryError);
    }

    // Record the vote and its country for the live activity feed.
    try {
      await env.DB.prepare(`
        INSERT INTO game_activity (
          event_type,
          faction_id,
          round_number,
          country_code
        )
        VALUES ('vote', ?, ?, ?)
      `).bind(
        factionId,
        round.round_number,
        typeof countryCode === "string" &&
          /^[A-Z]{2}$/.test(countryCode) &&
          countryCode !== "XX"
          ? countryCode
          : null
      ).run();
    } catch (activityError) {
      console.error("Activity logging failed:", activityError);
    }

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
