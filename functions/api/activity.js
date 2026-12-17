
export async function onRequestGet({ env }) {
  try {
    const result = await env.DB.prepare(`
      SELECT
        a.id,
        a.event_type,
        a.round_number,
        a.created_at,
        a.country_code,
        a.championship_id,
        c.championship_number,
        f.name AS faction_name
      FROM game_activity a
      LEFT JOIN factions f
        ON f.id = a.faction_id
      LEFT JOIN game_championships c
        ON c.id = a.championship_id
      ORDER BY a.id DESC
      LIMIT 30
    `).all();

    return new Response(
      JSON.stringify({
        activity: result.results || []
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    console.error("Activity API error:", error);

    return new Response(
      JSON.stringify({
        error: "Unable to load game activity."
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      }
    );
  }
}
