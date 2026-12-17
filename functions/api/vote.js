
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

    // Find the active championship.
    const championship = await env.DB.prepare(`
      SELECT id, championship_number
      FROM game_championships
      WHERE status = 'active'
      ORDER BY championship_number DESC
      LIMIT 1
    `).first();

    if (!championship) {
      return new Response(
        JSON.stringify({ error: "No active championship is available." }),
        {
          status: 409,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    // Find its currently open round.
    const round = await env.DB.prepare(`
      SELECT id, round_number
      FROM game_rounds
      WHERE championship_id = ?
        AND status = 'active'
        AND starts_at <= datetime('now')
        AND ends_at > datetime('now')
      ORDER BY round_number DESC
      LIMIT 1
    `).bind(championship.id).first();

    if (!round) {
      return new Response(
        JSON.stringify({ error: "No active voting round is available." }),
        {
          status: 409,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    // Insert only if the championship, round and faction remain eligible.
    const result = await env.DB.prepare(`
      INSERT OR IGNORE INTO game_round_votes (
        round_id,
        voter_id,
        faction_id
      )
      SELECT ?, ?, ?
      WHERE EXISTS (
        SELECT 1
        FROM game_championships c
        JOIN game_rounds r
          ON r.championship_id = c.id
        JOIN factions f
          ON f.id = ?
        WHERE c.id = ?
          AND c.status = 'active'
          AND r.id = ?
          AND r.status = 'active'
          AND r.starts_at <= datetime('now')
          AND r.ends_at > datetime('now')
          AND NOT EXISTS (
            SELECT 1
            FROM faction_eliminations e
            WHERE e.faction_id = f.id
              AND e.championship_id = c.id
          )
      )
    `).bind(
      round.id,
      voterId,
      factionId,
      factionId,
      championship.id,
      round.id
    ).run();

    if (result.meta.changes === 0) {
      return new Response(
        JSON.stringify({
          error: "You have already voted this round, or voting is no longer available for this faction."
        }),
        {
          status: 409,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    // Detect country for global participation statistics only.
    const rawCountryCode = request.cf?.country;
    const countryCode =
      typeof rawCountryCode === "string" &&
      /^[A-Z]{2}$/.test(rawCountryCode) &&
      rawCountryCode !== "XX"
        ? rawCountryCode
        : null;

    try {
      if (countryCode) {
        await env.DB.prepare(`
          INSERT OR IGNORE INTO voter_countries (
            voter_id,
            country_code
          )
          VALUES (?, ?)
        `).bind(voterId, countryCode).run();
      }
    } catch (countryError) {
      console.error("Country tracking failed:", countryError);
    }

    // Record the vote in the global activity feed.
    try {
      await env.DB.prepare(`
        INSERT INTO game_activity (
          event_type,
          faction_id,
          round_number,
          country_code,
          championship_id
        )
        VALUES ('vote', ?, ?, ?, ?)
      `).bind(
        factionId,
        round.round_number,
        countryCode,
        championship.id
      ).run();
    } catch (activityError) {
      console.error("Activity logging failed:", activityError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        roundNumber: round.round_number,
        championshipNumber: championship.championship_number,
        factionId,
        countryCode,
        countryDetected: Boolean(countryCode)
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    console.error("Voting API error:", error);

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
