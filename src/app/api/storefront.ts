import "server-only";
import { NextRequest } from "next/server";
import { createConsumerIdentityStore } from "@/adapters/consumer/postgres/identity";
import { env } from "@/platform/config/env";
import { createStorefrontApi } from "@/platform/http/storefront-api";
import { getCommerce, getCommercePool, isCheckoutEnabled } from "@/platform/registry";
import { CONSUMER_SESSION_COOKIE, readConsumerSession } from "@/platform/security/consumer-session";

function readRequestSession(request: Request) {
  if (!env.CONSUMER_SESSION_SECRET || !env.DATABASE_URL) return null;
  const token = new NextRequest(request.url, { headers: request.headers }).cookies.get(
    CONSUMER_SESSION_COOKIE,
  )?.value;
  return readConsumerSession(token, env.CONSUMER_SESSION_SECRET);
}

export const storefrontApi = createStorefrontApi({
  market: env.MARKET,
  origin: env.APP_ORIGIN ?? "",
  cookieSecret: env.CART_COOKIE_SECRET ?? "",
  secure: env.NODE_ENV === "production",
  checkoutEnabled: isCheckoutEnabled(),
  getCommerce,
  bindConsumerIdentity: async (cartId, request) => {
    const session = readRequestSession(request);
    if (session) {
      await createConsumerIdentityStore(getCommercePool()).bind(session.githubId, session.login, cartId);
    }
  },
  listConsumerCartIds: async (request) => {
    const session = readRequestSession(request);
    if (!session) return null;
    return createConsumerIdentityStore(getCommercePool()).listCartIds(session.githubId);
  },
});
