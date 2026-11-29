import { NextResponse } from "next/server";

import { env } from "@/platform/config/env";
import { issueOAuthState } from "@/platform/security/oauth-state";

const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "Cookie",
  "X-Content-Type-Options": "nosniff",
};

function oauthConfig() {
  const clientId = env.GITHUB_CLIENT_ID;
  const redirectUrl = env.GITHUB_OAUTH_REDIRECT_URL;
  const sessionSecret = env.CONSUMER_SESSION_SECRET;
  if (!clientId || !env.GITHUB_CLIENT_SECRET || !redirectUrl || !sessionSecret) {
    return null;
  }
  return { clientId, redirectUrl, sessionSecret };
}

export async function GET() {
  const config = oauthConfig();
  if (!config) {
    return NextResponse.json(
      { error: "GitHub sign-in is not configured" },
      { status: 503, headers: privateHeaders },
    );
  }
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUrl,
    scope: "read:user",
    state: issueOAuthState(config.sessionSecret),
  });
  return NextResponse.redirect(`https://github.com/login/oauth/authorize?${params}`, {
    status: 302,
    headers: privateHeaders,
  });
}
