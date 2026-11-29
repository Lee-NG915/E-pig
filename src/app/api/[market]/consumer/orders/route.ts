import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { createConsumerIdentityStore } from "@/adapters/consumer/postgres/identity";
import { env } from "@/platform/config/env";
import { getCommerce, getCommercePool } from "@/platform/registry";
import { CONSUMER_SESSION_COOKIE, readConsumerSession } from "@/platform/security/consumer-session";

const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "Cookie",
  "X-Content-Type-Options": "nosniff",
};

/** Signed-in consumer reads only orders bound to their GitHub subject. */
export async function GET(
  _request: Request,
  context: { params: Promise<{ market: string }> },
) {
  const { market } = await context.params;
  if (market !== env.MARKET) {
    return NextResponse.json(
      { error: "This market is not served here." },
      { status: 404, headers: privateHeaders },
    );
  }
  if (!env.CONSUMER_SESSION_SECRET || !env.DATABASE_URL) {
    return NextResponse.json(
      { error: "consumer sign-in is not configured" },
      { status: 503, headers: privateHeaders },
    );
  }
  const store = await cookies();
  const session = readConsumerSession(
    store.get(CONSUMER_SESSION_COOKIE)?.value,
    env.CONSUMER_SESSION_SECRET,
  );
  if (!session) {
    return NextResponse.json(
      { error: "sign in with GitHub to view your orders" },
      { status: 401, headers: privateHeaders },
    );
  }
  const cartIds = await createConsumerIdentityStore(getCommercePool()).listCartIds(session.githubId);
  const orders = await getCommerce().orders.listByCartIds(cartIds);
  return NextResponse.json({ orders }, { headers: privateHeaders });
}
