
export async function onRequest({ request, env }) {
  if (request.method !== "GET") {
    return new Response(
      JSON.stringify({ error: "Only GET requests are allowed." }),
      {
        status: 405,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  try {
    const [voteResult, countryResult] = await Promise.all([
      env.DB.prepare(`
        SELECT COUNT(*) AS totalVotes
        FROM game_round_votes
      `).first(),

      env.DB.prepare(`
        SELECT
          country_code AS countryCode,
          COUNT(*) AS voterCount
        FROM voter_countries
        WHERE country_code NOT IN ('XX', 'T1')
        GROUP BY country_code
        ORDER BY voterCount DESC, country_code ASC
      `).all()
    ]);

    const countries = countryResult.results || [];

    return new Response(
      JSON.stringify({
        success: true,
        totalVotes: Number(voteResult?.totalVotes || 0),
        totalCountries: countries.length,
        countries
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
    return new Response(
      JSON.stringify({
        error: "Could not load global participation.",
        details: error.message || String(error)
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}
