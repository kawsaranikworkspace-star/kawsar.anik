const SITE_ORIGIN = "https://kawsar-anik.pages.dev";
const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";

function page(message, status = 400) {
  const errorMessage = JSON.stringify(`authorization:github:failed:${message}`).replaceAll("<", "\\u003c");
  const html = `<!doctype html><meta charset="utf-8"><title>Portfolio Editor Login</title><p>${message}</p><script>
    if (window.opener) {
      window.opener.postMessage("authorizing:github", ${JSON.stringify(SITE_ORIGIN)});
      window.opener.postMessage(${errorMessage}, ${JSON.stringify(SITE_ORIGIN)});
    }
    window.close();
  </script>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Set-Cookie": "decap_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/oauth; Max-Age=0",
    },
  });
}

export async function onRequest(context) {
  if (context.request.method !== "GET") return page("Method not allowed", 405);
  const url = new URL(context.request.url);
  const cookies = context.request.headers.get("Cookie") || "";
  const stateCookie = cookies.match(/(?:^|;\s*)decap_oauth_state=([^.]+)\.([A-Za-z0-9_-]+)/);
  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");

  if (url.searchParams.has("error")) return page("GitHub sign-in was cancelled.");
  if (!stateCookie || !state || stateCookie[1] !== state || !code) {
    return page("GitHub sign-in could not be verified. Close this window and try again.");
  }

  const clientId = context.env.GITHUB_CLIENT_ID;
  const clientSecret = context.env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret) return page("GitHub OAuth is not configured.", 503);

  const tokenResponse = await fetch(GITHUB_TOKEN_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: `${SITE_ORIGIN}/api/oauth/callback`,
      state,
      code_verifier: stateCookie[2],
      repository_id: "1486747634",
    }),
  });
  if (!tokenResponse.ok) return page("GitHub could not complete sign-in. Please try again.", 502);

  const result = await tokenResponse.json();
  if (result.error || !result.access_token) {
    return page("GitHub did not return an editor access token. Check the app setup and try again.", 502);
  }

  const payload = JSON.stringify({ token: result.access_token, provider: "github" }).replaceAll("<", "\\u003c");
  const html = `<!doctype html><meta charset="utf-8"><title>Portfolio Editor Login</title><p>Signed in. This window will close.</p><script>
    if (window.opener) {
      window.opener.postMessage("authorizing:github", ${JSON.stringify(SITE_ORIGIN)});
      window.opener.postMessage("authorization:github:success:" + ${JSON.stringify(payload)}, ${JSON.stringify(SITE_ORIGIN)});
    }
    window.close();
  </script>`;
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": "decap_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/oauth; Max-Age=0",
      "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
