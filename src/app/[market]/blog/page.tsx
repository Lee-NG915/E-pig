import { Suspense } from "react";

import type { Metadata } from "next";
import { connection } from "next/server";

import { CartSheetMount } from "@/modules/cart/components/cart-sheet-mount/cart-sheet-mount";
import { BlogList } from "@/modules/content/components/blog-list/blog-list";
import { SiteFooter } from "@/modules/content/components/site-footer/site-footer";
import { SiteHeader } from "@/modules/content/components/site-header/site-header";
import { blogPosts, personalBlog } from "@/modules/content/lib/blog-posts";
import { isMarketId } from "@/platform/config/markets";
import { withMarketPrefix } from "@/platform/config/market-path";
import { getCapabilities } from "@/platform/registry";
import {
  authorProfile,
  buildBlogJsonLd,
  buildPageMetadata,
  jsonLdScriptProps,
  siteName,
} from "@/platform/seo";
import { buildRuntimeCanonicalUrl } from "@/platform/seo/server-origin";

type BlogPageProps = { params: Promise<{ market: string }> };

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { market: marketParam } = await params;
  if (!isMarketId(marketParam)) return buildPageMetadata({ title: siteName, noIndex: true });

  const path = withMarketPrefix(marketParam, "/blog");
  return buildPageMetadata({
    title: `Blog · ${personalBlog.name} | ${siteName}`,
    description:
      "Selected DTC storefront engineering notes on Shopify, Next.js architecture, design systems, performance, and observability from Color 手记.",
    canonicalUrl: buildRuntimeCanonicalUrl(marketParam, path),
    authors: [{ name: authorProfile.name, url: authorProfile.blogUrl }],
  });
}

async function BlogJsonLd() {
  await connection();
  const { market } = getCapabilities();
  if (!isMarketId(market.id)) return null;
  const url = buildRuntimeCanonicalUrl(market.id, withMarketPrefix(market.id, "/blog"));
  const data = buildBlogJsonLd({
    name: `${siteName} Engineering Journal · ${personalBlog.name}`,
    url,
    description:
      "Curated DTC independent site architecture, Shopify, Next.js performance, design system, and observability notes.",
    sameAs: [...authorProfile.sameAs, personalBlog.hubUrl],
    author: {
      name: authorProfile.name,
      jobTitle: authorProfile.jobTitle,
      url: authorProfile.blogUrl,
      sameAs: authorProfile.sameAs,
    },
    posts: blogPosts.map((post) => ({
      headline: post.title,
      description: post.description,
      url: post.href,
      datePublished: post.publishedDateIso,
      keywords: post.tags,
    })),
  });
  return <script {...jsonLdScriptProps(data)} />;
}

async function MarketChrome() {
  await connection();
  const { market } = getCapabilities();
  return <CartSheetMount market={{ id: market.id, currency: market.currency }}><SiteHeader /></CartSheetMount>;
}

function HeaderSkeleton() {
  return <div className="h-[6.25rem] border-b bg-background" aria-hidden="true" />;
}

export default function BlogPage() {
  return (
    <div className="min-h-screen">
      <Suspense fallback={null}><BlogJsonLd /></Suspense>
      <Suspense fallback={<HeaderSkeleton />}><MarketChrome /></Suspense>
      <main><BlogList posts={blogPosts} /></main>
      <SiteFooter />
    </div>
  );
}
