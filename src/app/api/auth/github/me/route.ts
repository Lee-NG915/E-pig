import { cookies } from "next/headers";
import { connection, NextResponse } from "next/server";

import { env } from "@/platform/config/env";
import { isGitHubAuthEnabled } from "@/platform/registry";
import { CONSUMER_SESSION_COOKIE, readConsumerSession } from "@/platform/security/consumer-session";

const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "Cookie",
  "X-Content-Type-Options": "nosniff",
};

export async function GET() {
  // 登录态属于请求时数据：禁止被构建期 prerender 或 CDN 缓存。
  await connection();
  const enabled = isGitHubAuthEnabled();
  if (!enabled || !env.CONSUMER_SESSION_SECRET) {
    return NextResponse.json({ enabled, signed_in: false }, { headers: privateHeaders });
  }
  const store = await cookies();
  const session = readConsumerSession(
    store.get(CONSUMER_SESSION_COOKIE)?.value,
    env.CONSUMER_SESSION_SECRET,
  );
  if (!session) {
    return NextResponse.json({ enabled: true, signed_in: false }, { headers: privateHeaders });
  }
  return NextResponse.json(
    { enabled: true, signed_in: true, github_id: session.githubId, login: session.login },
    { headers: privateHeaders },
  );
}
