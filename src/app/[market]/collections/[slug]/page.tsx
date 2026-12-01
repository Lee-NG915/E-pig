import { Suspense } from "react";

import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import { CartMarketProvider } from "@/modules/cart/components/cart-market-context/cart-market-context";
import { CartSheetMount } from "@/modules/cart/components/cart-sheet-mount/cart-sheet-mount";
import { ProductList } from "@/modules/catalog/components/product-list/product-list";
import {
  findCollectionByHandle,
  loadCollectionListing,
  parseProductListQuery,
  type ProductListSearchParams,
} from "@/modules/catalog/lib/plp-query";
import { getCategorySeoGeoProfile } from "@/modules/catalog/lib/seo-geo-copy";
import { SiteFooter } from "@/modules/content/components/site-footer/site-footer";
import { SiteHeader } from "@/modules/content/components/site-header/site-header";
import { pickRelatedCollections } from "@/modules/content/lib/related-collections";
import { isMarketId } from "@/platform/config/markets";
import { withMarketPrefix } from "@/platform/config/market-path";
import { getCapabilities } from "@/platform/registry";
import {
  buildBreadcrumbJsonLd,
  buildCollectionJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  jsonLdScriptProps,
  siteName,
} from "@/platform/seo";
import { buildRuntimeCanonicalUrl } from "@/platform/seo/server-origin";

type CollectionPageProps = {
  params: Promise<{ market: string; slug: string }>;
  searchParams: Promise<ProductListSearchParams>;
};

export async function generateMetadata({
  params,
  searchParams,
}: CollectionPageProps): Promise<Metadata> {
  const { market: marketParam, slug } = await params;
  const query = parseProductListQuery(await searchParams);

  if (!isMarketId(marketParam)) {
    return buildPageMetadata({ title: siteName, noIndex: true });
  }

  await connection();
  const { catalog } = getCapabilities();
  const collections = await catalog.listCollections();
  const collection = findCollectionByHandle(collections, slug);

  if (!collection) {
    return buildPageMetadata({
      title: `Collection not found | ${siteName}`,
      noIndex: true,
    });
  }

  const seoProfile = getCategorySeoGeoProfile(slug, collection.title);
  const path = withMarketPrefix(marketParam, `/collections/${slug}`);
  return buildPageMetadata({
    title: `${collection.title} — Apartment Furniture | ${siteName}`,
    description: seoProfile.metaDescription,
    canonicalUrl: buildRuntimeCanonicalUrl(marketParam, path),
    // 筛选、排序、空即将上线页和无效查询均不单独索引。
    noIndex: Boolean(
      slug === "coming-soon" || query.sort || query.hasFilters || query.issues.length,
    ),
  });
}

async function MarketChrome() {
  await connection();
  const { market } = getCapabilities();
  return (
    <CartSheetMount
      market={{ id: market.id, currency: market.currency }}
    >
      <SiteHeader />
    </CartSheetMount>
  );
}

async function CollectionProductList({
  params,
  searchParams,
}: {
  params: Promise<{ market: string; slug: string }>;
  searchParams: Promise<ProductListSearchParams>;
}) {
  const { slug } = await params;
  const rawQuery = await searchParams;

  await connection();
  const { catalog, market } = getCapabilities();

  const listing = await loadCollectionListing(catalog, slug, rawQuery);
  if (!listing) {
    notFound();
  }
  const { collections, collection, products, sort, filters, availableColours, issues } = listing;
  const relatedCollections = pickRelatedCollections(collections, slug, market.id);
  const seoProfile = getCategorySeoGeoProfile(slug, collection.title);
  const canonicalUrl = buildRuntimeCanonicalUrl(
    market.id,
    withMarketPrefix(market.id, `/collections/${slug}`),
  );
  const homeUrl = buildRuntimeCanonicalUrl(
    market.id,
    withMarketPrefix(market.id, "/"),
  );

  const collectionJsonLd = isMarketId(market.id)
    ? buildCollectionJsonLd({
        name: collection.title,
        description: seoProfile.metaDescription,
        url: canonicalUrl,
        items: products.map((item) => ({
          name: item.name,
          url: buildRuntimeCanonicalUrl(
            market.id,
            withMarketPrefix(market.id, `/products/${item.slug}`),
          ),
        })),
      })
    : null;
  const breadcrumbJsonLd = isMarketId(market.id)
    ? buildBreadcrumbJsonLd([
        { name: "Home", url: homeUrl },
        { name: collection.title, url: canonicalUrl },
      ])
    : null;
  const faqJsonLd =
    isMarketId(market.id) && issues.length === 0
      ? buildFaqJsonLd(seoProfile.faqs)
      : null;

  return (
    <CartMarketProvider
      market={{ id: market.id, currency: market.currency }}
    >
      {collectionJsonLd ? <script {...jsonLdScriptProps(collectionJsonLd)} /> : null}
      {breadcrumbJsonLd ? <script {...jsonLdScriptProps(breadcrumbJsonLd)} /> : null}
      {faqJsonLd ? <script {...jsonLdScriptProps(faqJsonLd)} /> : null}
      <ProductList
        products={products}
        collection={collection}
        marketId={market.id}
        sort={sort}
        filters={filters}
        availableColours={availableColours}
        filterIssues={issues}
        relatedCollections={relatedCollections}
      />
    </CartMarketProvider>
  );
}

function HeaderSkeleton() {
  return <div className="h-[6.25rem] border-b bg-background" aria-hidden="true" />;
}

function ProductListSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 h-10 max-w-sm animate-pulse rounded-2xl bg-secondary" />
      <div className="grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl bg-secondary" />
        ))}
      </div>
    </div>
  );
}

export default function CollectionPage({ params, searchParams }: CollectionPageProps) {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<HeaderSkeleton />}>
        <MarketChrome />
      </Suspense>
      <main>
        <Suspense fallback={<ProductListSkeleton />}>
          <CollectionProductList params={params} searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
