import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { getCapabilities } from "@/platform/registry";
import { getPublicSiteOrigin } from "@/platform/seo/server-origin";

const DISALLOWED_PATHS = [
  "/api/",
  "/*/cart",
  "/*/checkout",
  "/*/orders",
  "/*/search",
  "/*/compare",
  "/*?*sort=*",
  "/*?*colour=*",
  "/*?*minPrice=*",
  "/*?*maxPrice=*",
];

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  const { market } = getCapabilities();
  const origin = getPublicSiteOrigin(market.id);

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: ["OAI-SearchBot", "PerplexityBot", "Claude-SearchBot"],
        allow: "/",
        disallow: ["/api/", "/*/cart", "/*/checkout", "/*/orders"],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
