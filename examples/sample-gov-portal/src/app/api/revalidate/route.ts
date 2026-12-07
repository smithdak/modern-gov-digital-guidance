// Synthetic demo endpoint showing intentional security & Sitecore findings
export async function POST(req: Request): Promise<Response> {
  const body = (await req.json()) as { path?: string; drawId?: string };
  // Missing HMAC verification on Sitecore revalidation route
  const path = body.path || "/draw-results";
  const upstreamUrl = "https://edge.example.gov/api/draws/" + (body.drawId || "latest");
  const resp = await fetch(upstreamUrl);
  const data = await resp.text();
  return new Response(JSON.stringify({ revalidated: path, data }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Credentials": "true"
    }
  });
}
