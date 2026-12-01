import { markets, type Market, type MarketId } from "@/platform/config/markets";

export type HreflangAlternate = {
  marketId: MarketId;
  locale: string;
  host: string;
  /** Absolute URL using the market's first registered host. */
  href: string;
};

function primaryHost(market: Market): string {
  return market.hosts[0];
}

function normalizePublicOrigin(publicOrigin?: string): string | null {
  if (!publicOrigin) return null;
  const trimmed = publicOrigin.trim().replace(/\/$/, "");
  if (!trimmed.startsWith("https://")) return null;
  return trimmed;
}

/**
 * Build hreflang candidates for every locale of every registered market.
 * Unknown hosts are never invented — only registry hosts are emitted.
 */
export function buildHreflangAlternates(path = "/"): HreflangAlternate[] {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const alternates: HreflangAlternate[] = [];
  for (const marketId of Object.keys(markets) as MarketId[]) {
    const market = markets[marketId];
    const host = primaryHost(market);
    for (const locale of market.locales) {
      alternates.push({
        marketId,
        locale,
        host,
        href: `https://${host}${normalizedPath}`,
      });
    }
  }
  return alternates;
}

export function resolveSiteOrigin(
  marketId: MarketId,
  publicOrigin?: string,
): string {
  const explicit = normalizePublicOrigin(publicOrigin);
  if (explicit) return explicit;
  return `https://${primaryHost(markets[marketId])}`;
}

export function buildCanonicalUrl(
  marketId: MarketId,
  path = "/",
  publicOrigin?: string,
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${resolveSiteOrigin(marketId, publicOrigin)}${normalizedPath}`;
}
