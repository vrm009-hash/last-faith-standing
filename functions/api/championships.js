
export async function onRequestGet({ env }) {
  try {
    const result = await env.DB.prepare(`
      SELECT
        c.id,
        c.championship_number,
        c.started_at,
        c.completed_at,
        f.name AS champion_name
      FROM game_championships c
      JOIN factions f
        ON f.id = c.champion_faction_id
      WHERE c.status = 'completed'
        AND c.champion_faction_id IS NOT NULL
      ORDER BY c.championship_number DESC
      LIMIT 20
    `).all();

    return new Response(
      JSON.stringify({
        success: true,
        championships: result.results || []
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: "Unable to load championship history."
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
