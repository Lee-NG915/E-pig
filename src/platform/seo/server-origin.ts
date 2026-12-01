import "server-only";

import { env } from "@/platform/config/env";
import type { MarketId } from "@/platform/config/markets";

import { buildCanonicalUrl, resolveSiteOrigin } from "./hreflang";

export function getPublicSiteOrigin(marketId: MarketId): string {
  return resolveSiteOrigin(marketId, env.APP_ORIGIN);
}

export function buildRuntimeCanonicalUrl(
  marketId: MarketId,
  path = "/",
): string {
  return buildCanonicalUrl(marketId, path, env.APP_ORIGIN);
}
