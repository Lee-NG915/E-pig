import { connection, NextResponse } from "next/server";

import { helpTopics, type HelpTopic } from "@/modules/content/components/help-content/help-content";
import { blogPosts } from "@/modules/content/lib/blog-posts";
import { withMarketPrefix } from "@/platform/config/market-path";
import { getCapabilities } from "@/platform/registry";
import { authorProfile, defaultDescription, externalPlatformLinks, siteName } from "@/platform/seo";
import { buildRuntimeCanonicalUrl } from "@/platform/seo/server-origin";

export async function GET() {
  await connection();
  const { catalog, market } = getCapabilities();
  const [collections, products] = await Promise.all([
    catalog.listCollections(),
    catalog.listProducts({ limit: 16 }),
  ]);

  const activeCollections = collections.filter((item) => item.handle !== "coming-soon");
  const helpSlugs = Object.keys(helpTopics) as HelpTopic[];

  const lines: string[] = [
    `# ${siteName}`,
    "",
    `> ${defaultDescription} Active sandbox storefront market: ${market.name} (${market.currency}).`,
    "",
    "## Core Furniture Collections",
    ...activeCollections.map((col) => {
      const url = buildRuntimeCanonicalUrl(
        market.id,
        withMarketPrefix(market.id, `/collections/${col.handle}`),
      );
      return `- [${col.title}](${url}): Browse E-pig ${col.title.toLowerCase()} in ${market.currency}.`;
    }),
    "",
    "## Flagship Products (Sample)",
    ...products.map((p) => {
      const url = buildRuntimeCanonicalUrl(
        market.id,
        withMarketPrefix(market.id, `/products/${p.slug}`),
      );
      return `- [${p.name}](${url}): ${p.category} · ${p.colour} · ${market.currency} ${p.price.amount}`;
    }),
    "",
    "## Storefront Engineering Journal (Color 手记)",
    ...blogPosts.map((post) => `- [${post.title}](${post.href}): ${post.description}`),
    "",
    "## Sandbox Store Policies & Help",
    ...helpSlugs.map((slug) => {
      const url = buildRuntimeCanonicalUrl(
        market.id,
        withMarketPrefix(market.id, `/help/${slug}`),
      );
      return `- [${helpTopics[slug].title}](${url}): ${helpTopics[slug].paragraphs[0]}`;
    }),
    "",
    `## Creator & Official External Profiles (${authorProfile.name})`,
    ...externalPlatformLinks.map((link) => `- [${link.label}](${link.href})`),
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
