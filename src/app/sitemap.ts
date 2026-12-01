import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { helpTopics, type HelpTopic } from "@/modules/content/components/help-content/help-content";
import { withMarketPrefix } from "@/platform/config/market-path";
import { getCapabilities } from "@/platform/registry";
import { buildRuntimeCanonicalUrl } from "@/platform/seo/server-origin";

const STATIC_LAST_MODIFIED = new Date("2026-12-01T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const { catalog, market } = getCapabilities();
  const [collections, products] = await Promise.all([
    catalog.listCollections(),
    catalog.listProducts(),
  ]);

  const indexableCollections = collections.filter((c) => c.handle !== "coming-soon");
  const helpSlugs = Object.keys(helpTopics) as HelpTopic[];

  return [
    {
      url: buildRuntimeCanonicalUrl(market.id, withMarketPrefix(market.id, "/")),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: buildRuntimeCanonicalUrl(market.id, withMarketPrefix(market.id, "/blog")),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...indexableCollections.map((collection) => ({
      url: buildRuntimeCanonicalUrl(
        market.id,
        withMarketPrefix(market.id, `/collections/${collection.handle}`),
      ),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...products.map((product) => ({
      url: buildRuntimeCanonicalUrl(
        market.id,
        withMarketPrefix(market.id, `/products/${product.slug}`),
      ),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...helpSlugs.map((slug) => ({
      url: buildRuntimeCanonicalUrl(
        market.id,
        withMarketPrefix(market.id, `/help/${slug}`),
      ),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];
}
