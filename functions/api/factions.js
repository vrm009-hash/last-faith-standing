export async function onRequestGet({ request, env }) {
  try {
    let voterId = request.headers
      .get("Cookie")
      ?.match(/lfs_voter=([a-f0-9-]+)/)?.[1];

    const isNewVoter = !voterId;

    if (isNewVoter) {
      voterId = crypto.randomUUID().replaceAll("-", "");
    }

    const result = await env.DB.prepare(
      "SELECT id, name, votes FROM factions ORDER BY votes DESC"
    ).all();

    const previousVote = await env.DB.prepare(
      "SELECT faction_id FROM votes WHERE voter_id = ?"
    ).bind(voterId).first();

    return new Response(JSON.stringify({
      factions: result.results,
      previousVote: previousVote?.faction_id || null
    }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        ...(isNewVoter
          ? { "Set-Cookie": `lfs_voter=${voterId}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000` }
          : {})
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      error: "Unable to load factions."
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
