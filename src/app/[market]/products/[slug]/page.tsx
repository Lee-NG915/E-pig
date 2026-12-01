import { Suspense } from "react";

import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import { isAppError } from "@/core/errors/errors";
import { CartMarketProvider } from "@/modules/cart/components/cart-market-context/cart-market-context";
import { CartSheetMount } from "@/modules/cart/components/cart-sheet-mount/cart-sheet-mount";
import { ProductDetail } from "@/modules/catalog/components/product-detail/product-detail";
import { categoryToCollectionHandle, getCategorySeoGeoProfile } from "@/modules/catalog/lib/seo-geo-copy";
import { SiteFooter } from "@/modules/content/components/site-footer/site-footer";
import { SiteHeader } from "@/modules/content/components/site-header/site-header";
import { isMarketId } from "@/platform/config/markets";
import { withMarketPrefix } from "@/platform/config/market-path";
import { getCapabilities } from "@/platform/registry";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildProductJsonLd,
  jsonLdScriptProps,
  siteName,
} from "@/platform/seo";
import { buildRuntimeCanonicalUrl } from "@/platform/seo/server-origin";

type ProductPageProps = {
  params: Promise<{ market: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { market: marketParam, slug } = await params;
  if (!isMarketId(marketParam)) {
    return buildPageMetadata({ title: siteName, noIndex: true });
  }

  await connection();
  const { catalog } = getCapabilities();
  try {
    const product = await catalog.getProduct(slug);
    return buildPageMetadata({
      title: `${product.name} — ${product.category} | ${siteName}`,
      description: product.description,
      canonicalUrl: buildRuntimeCanonicalUrl(
        marketParam,
        withMarketPrefix(marketParam, `/products/${product.slug}`),
      ),
    });
  } catch (error) {
    if (isAppError(error) && error.kind === "not_found") {
      return buildPageMetadata({ title: `Product not found | ${siteName}`, noIndex: true });
    }
    throw error;
  }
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

async function ProductDetailSection({
  params,
  searchParams,
}: ProductPageProps) {
  const { slug } = await params;
  const { variant } = await searchParams;

  await connection();
  const { catalog, market } = getCapabilities();

  let product;
  try {
    product = await catalog.getProduct(slug);
  } catch (error) {
    if (isAppError(error) && error.kind === "not_found") {
      notFound();
    }
    throw error;
  }

  const productUrl = buildRuntimeCanonicalUrl(
    market.id,
    withMarketPrefix(market.id, `/products/${product.slug}`),
  );
  const collectionHandle = categoryToCollectionHandle(product.category);
  const collectionUrl = buildRuntimeCanonicalUrl(
    market.id,
    withMarketPrefix(market.id, `/collections/${collectionHandle}`),
  );
  const homeUrl = buildRuntimeCanonicalUrl(
    market.id,
    withMarketPrefix(market.id, "/"),
  );
  const seoProfile = getCategorySeoGeoProfile(product.category);

  const jsonLd = isMarketId(market.id)
    ? buildProductJsonLd({
        name: product.name,
        description: product.description,
        imageUrl: product.gallery[0]?.src ?? product.image,
        sku: product.variants[0]?.sku ?? product.id,
        url: productUrl,
        category: product.category,
        materials: product.materials,
        offer: {
          price: product.price.amount,
          priceCurrency: product.price.currency,
          availability: product.availability,
          url: productUrl,
          sku: product.variants[0]?.sku ?? product.id,
        },
        ...(product.variants.length > 1
          ? {
              variants: product.variants.map((v) => ({
                name: `${product.name} — ${v.label}`,
                sku: v.sku,
                imageUrl: v.image,
                price: v.price.amount,
                priceCurrency: v.price.currency,
                availability: v.availability,
                url: `${productUrl}?variant=${encodeURIComponent(v.id)}`,
              })),
            }
          : {}),
      })
    : null;

  const breadcrumbJsonLd = isMarketId(market.id)
    ? buildBreadcrumbJsonLd([
        { name: "Home", url: homeUrl },
        { name: product.category, url: collectionUrl },
        { name: product.name, url: productUrl },
      ])
    : null;

  const faqJsonLd = isMarketId(market.id) ? buildFaqJsonLd(seoProfile.faqs) : null;

  let bundleCompanion;
  if (product.bundleCompanionId) {
    try {
      bundleCompanion = await catalog.getProduct(product.bundleCompanionId);
    } catch (error) {
      if (!isAppError(error) || error.kind !== "not_found") throw error;
    }
  }

  return (
    <CartMarketProvider market={{ id: market.id, currency: market.currency }}>
      {jsonLd ? <script {...jsonLdScriptProps(jsonLd)} /> : null}
      {breadcrumbJsonLd ? <script {...jsonLdScriptProps(breadcrumbJsonLd)} /> : null}
      {faqJsonLd ? <script {...jsonLdScriptProps(faqJsonLd)} /> : null}
      <ProductDetail
        key={`${product.id}:${JSON.stringify(variant)}`}
        product={product}
        initialVariantId={variant}
        bundleCompanion={bundleCompanion}
      />
    </CartMarketProvider>
  );
}

function HeaderSkeleton() {
  return <div className="h-16 border-b bg-background" aria-hidden="true" />;
}

function ProductSkeleton() {
  return (
    <div className="mx-auto flex max-w-[1050px] flex-col gap-8 px-4 py-12 lg:flex-row">
      <div className="h-[394px] w-full animate-pulse rounded-[5px] bg-secondary lg:h-[550px] lg:w-[510px]" />
      <div className="h-[471px] w-full animate-pulse rounded-[5px] bg-secondary lg:w-[510px]" />
    </div>
  );
}

export default function ProductPage({ params, searchParams }: ProductPageProps) {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<HeaderSkeleton />}>
        <MarketChrome />
      </Suspense>
      <main>
        <Suspense fallback={<ProductSkeleton />}>
          <ProductDetailSection params={params} searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
