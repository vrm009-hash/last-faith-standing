
export async function onRequest({ request }) {
  const country =
    request.cf?.country ||
    request.headers.get("CF-IPCountry") ||
    null;

  return new Response(
    JSON.stringify({
      countryCode: country,
      detected: Boolean(country)
    }),
    {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store"
      }
    }
  );
}
