// Step 1 of the GitHub login flow for /admin.
// Sends the editor to GitHub's own login/authorize screen.
exports.handler = async function (event) {
  const clientId = process.env.OAUTH_GITHUB_CLIENT_ID;
  // Use the address the visitor is actually on (live site or branch preview).
  const host = event.headers && event.headers.host;
  const siteUrl = host ? `https://${host}` : process.env.URL || "https://17studio.co";
  const redirectUri = `${siteUrl}/api/callback`;

  if (!clientId) {
    return {
      statusCode: 500,
      body: "Missing OAUTH_GITHUB_CLIENT_ID environment variable in Netlify site settings.",
    };
  }

  const authorizeUrl =
    "https://github.com/login/oauth/authorize" +
    `?client_id=${encodeURIComponent(clientId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    "&scope=repo,user";

  return {
    statusCode: 302,
    headers: { Location: authorizeUrl },
  };
};
