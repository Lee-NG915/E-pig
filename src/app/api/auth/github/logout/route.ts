import { NextResponse } from "next/server";

import { env } from "@/platform/config/env";
import { CONSUMER_SESSION_COOKIE } from "@/platform/security/consumer-session";

const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "Cookie",
  "X-Content-Type-Options": "nosniff",
};

export async function POST(request: Request) {
  const trustedOrigin = env.APP_ORIGIN ? new URL(env.APP_ORIGIN).origin : "";
  if (
    (trustedOrigin && request.headers.get("origin") !== trustedOrigin) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  ) {
    return NextResponse.json(
      { error: "Open this store and try again." },
      { status: 403, headers: privateHeaders },
    );
  }

  const response = NextResponse.json({ signed_out: true }, { headers: privateHeaders });
  response.cookies.set(CONSUMER_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}
