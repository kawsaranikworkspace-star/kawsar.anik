const SITE_ORIGIN = "https://kawsar-anik.pages.dev";
const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";

function base64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export async function onRequest(context) {
  if (context.request.method !== "GET") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "GET" } });
  }

  const clientId = context.env.GITHUB_CLIENT_ID;
  if (!clientId) return new Response("GitHub OAuth is not configured", { status: 503 });

  const state = crypto.randomUUID();
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
  const challengeBytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  const challenge = base64Url(new Uint8Array(challengeBytes));
  const redirect = new URL(GITHUB_AUTHORIZE_URL);
  redirect.searchParams.set("client_id", clientId);
  redirect.searchParams.set("redirect_uri", `${SITE_ORIGIN}/api/oauth/callback`);
  redirect.searchParams.set("state", state);
  redirect.searchParams.set("code_challenge", challenge);
  redirect.searchParams.set("code_challenge_method", "S256");
  redirect.searchParams.set("allow_signup", "false");

  return new Response(null, {
    status: 302,
    headers: {
      Location: redirect.toString(),
      "Cache-Control": "no-store",
      "Set-Cookie": `decap_oauth_state=${state}.${verifier}; HttpOnly; Secure; SameSite=Lax; Path=/api/oauth; Max-Age=600`,
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
