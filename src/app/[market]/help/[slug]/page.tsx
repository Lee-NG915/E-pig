import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CartSheetMount } from "@/modules/cart/components/cart-sheet-mount/cart-sheet-mount";
import { HelpContent, helpTopics, isHelpTopic } from "@/modules/content/components/help-content/help-content";
import { SiteHeader } from "@/modules/content/components/site-header/site-header";
import { SiteFooter } from "@/modules/content/components/site-footer/site-footer";
import { withMarketPrefix } from "@/platform/config/market-path";
import { isMarketId } from "@/platform/config/markets";
import { getCapabilities } from "@/platform/registry";
import { buildPageMetadata, siteName } from "@/platform/seo";
import { buildRuntimeCanonicalUrl } from "@/platform/seo/server-origin";

type Props = { params: Promise<{ market: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { market: marketId, slug } = await params;
  if (!isMarketId(marketId) || !isHelpTopic(slug)) {
    return buildPageMetadata({ title: `Help | ${siteName}`, noIndex: true });
  }
  await connection();
  const topic = helpTopics[slug];
  return buildPageMetadata({
    title: `${topic.title} — Help | ${siteName}`,
    description: topic.paragraphs[0],
    canonicalUrl: buildRuntimeCanonicalUrl(
      marketId,
      withMarketPrefix(marketId, `/help/${slug}`),
    ),
  });
}

async function Chrome() {
  await connection();
  const { market } = getCapabilities();
  return (
    <CartSheetMount market={market}>
      <SiteHeader />
    </CartSheetMount>
  );
}

async function Content({ params }: Props) {
  const { market: marketId, slug } = await params;
  await connection();
  const { market } = getCapabilities();
  if (!isMarketId(marketId) || marketId !== market.id || !isHelpTopic(slug)) notFound();
  return <HelpContent marketId={market.id} topic={slug} />;
}

export default function HelpPage(props: Props) {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<div className="h-24 border-b" />}>
        <Chrome />
      </Suspense>
      <main>
        <Suspense fallback={<p role="status" className="p-8">Loading help…</p>}>
          <Content {...props} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
