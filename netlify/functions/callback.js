// Step 2 of the GitHub login flow for /admin.
// GitHub sends the browser back here with a one-time code; this
// exchanges it for an access token and hands that token back to the
// admin panel via the postMessage handshake Decap CMS expects.
exports.handler = async function (event) {
  const clientId = process.env.OAUTH_GITHUB_CLIENT_ID;
  const clientSecret = process.env.OAUTH_GITHUB_CLIENT_SECRET;
  const code = event.queryStringParameters && event.queryStringParameters.code;

  if (!clientId || !clientSecret) {
    return {
      statusCode: 500,
      body: "Missing OAUTH_GITHUB_CLIENT_ID / OAUTH_GITHUB_CLIENT_SECRET environment variables in Netlify site settings.",
    };
  }
  if (!code) {
    return { statusCode: 400, body: "Missing authorization code from GitHub." };
  }

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
  });
  const tokenData = await tokenResponse.json();

  if (tokenData.error) {
    return {
      statusCode: 401,
      body: `GitHub login failed: ${tokenData.error_description || tokenData.error}`,
    };
  }

  const payload = JSON.stringify({ token: tokenData.access_token, provider: "github" });

  // Only ever hand the token back to the admin panel on this same address.
  const origin = JSON.stringify(`https://${event.headers.host}`);

  const html = `<!doctype html><html><body>
<script>
  (function () {
    function receiveMessage(e) {
      if (e.origin !== ${origin}) return;
      window.opener.postMessage('authorization:github:success:${payload}', e.origin);
      window.removeEventListener('message', receiveMessage, false);
    }
    window.addEventListener('message', receiveMessage, false);
    window.opener.postMessage('authorizing:github', '*');
  })();
</script>
</body></html>`;

  return {
    statusCode: 200,
    headers: { "Content-Type": "text/html" },
    body: html,
  };
};
