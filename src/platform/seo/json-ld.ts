import { externalPlatformLinks, siteName } from "./config";

export type ProductOfferJsonLdInput = {
  price: number;
  priceCurrency: string;
  availability: "in-stock" | "out-of-stock";
  url?: string;
  sku?: string;
  name?: string;
  imageUrl?: string;
};

export type ProductJsonLdInput = {
  name: string;
  description?: string;
  url?: string;
  imageUrl?: string;
  sku?: string;
  brandName?: string;
  category?: string;
  materials?: readonly string[];
  offer?: ProductOfferJsonLdInput;
  variants?: readonly ProductOfferJsonLdInput[];
};

/** Escape for safe embedding inside <script type="application/ld+json">. */
export function serializeForInlineScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function toSchemaAvailability(availability: "in-stock" | "out-of-stock"): string {
  return availability === "in-stock"
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";
}

function buildOfferNode(offer: ProductOfferJsonLdInput): Record<string, unknown> {
  return {
    "@type": "Offer",
    price: offer.price.toFixed(2),
    priceCurrency: offer.priceCurrency,
    availability: toSchemaAvailability(offer.availability),
    itemCondition: "https://schema.org/NewCondition",
    ...(offer.url ? { url: offer.url } : {}),
    ...(offer.sku ? { sku: offer.sku } : {}),
  };
}

export function buildProductJsonLd(input: ProductJsonLdInput): Record<string, unknown> {
  const brand = {
    "@type": "Brand",
    name: input.brandName ?? siteName,
  };

  if (input.variants && input.variants.length > 1) {
    return {
      "@context": "https://schema.org",
      "@type": "ProductGroup",
      name: input.name,
      description: input.description,
      url: input.url,
      image: input.imageUrl,
      productGroupID: input.sku,
      brand,
      ...(input.category ? { category: input.category } : {}),
      ...(input.materials?.length ? { material: input.materials.join(", ") } : {}),
      variesBy: ["https://schema.org/color", "https://schema.org/size"],
      hasVariant: input.variants.map((variant) => ({
        "@type": "Product",
        name: variant.name ?? input.name,
        ...(variant.sku ? { sku: variant.sku } : {}),
        ...(variant.imageUrl ?? input.imageUrl ? { image: variant.imageUrl ?? input.imageUrl } : {}),
        brand,
        offers: buildOfferNode(variant),
      })),
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    url: input.url,
    image: input.imageUrl,
    sku: input.sku,
    brand,
    ...(input.category ? { category: input.category } : {}),
    ...(input.materials?.length ? { material: input.materials.join(", ") } : {}),
    ...(input.offer ? { offers: buildOfferNode(input.offer) } : {}),
  };
}

export type CollectionItemJsonLdInput = {
  name: string;
  url: string;
};

export type CollectionJsonLdInput = {
  name: string;
  description?: string;
  url: string;
  items?: readonly CollectionItemJsonLdInput[];
};

export function buildCollectionJsonLd(
  input: CollectionJsonLdInput,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url: input.url,
    ...(input.items?.length
      ? {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: input.items.length,
            itemListElement: input.items.slice(0, 24).map((item, idx) => ({
              "@type": "ListItem",
              position: idx + 1,
              name: item.name,
              url: item.url,
            })),
          },
        }
      : {}),
  };
}

export type BreadcrumbItemInput = {
  name: string;
  url: string;
};

export function buildBreadcrumbJsonLd(
  items: readonly BreadcrumbItemInput[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export type FaqItemInput = {
  question: string;
  answer: string;
};

export function buildFaqJsonLd(
  faqs: readonly FaqItemInput[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export type PersonJsonLdInput = {
  name: string;
  alternateName?: string;
  jobTitle?: string;
  url?: string;
  sameAs?: readonly string[];
};

export type OrganizationJsonLdInput = {
  name: string;
  url: string;
  description?: string;
  sameAs?: readonly string[];
  founder?: PersonJsonLdInput;
};

export type WebSiteJsonLdInput = {
  name: string;
  url: string;
  description?: string;
  author?: PersonJsonLdInput;
};

function buildPersonNode(author: PersonJsonLdInput): Record<string, unknown> {
  return {
    "@type": "Person",
    name: author.name,
    ...(author.alternateName ? { alternateName: author.alternateName } : {}),
    ...(author.jobTitle ? { jobTitle: author.jobTitle } : {}),
    ...(author.url ? { url: author.url } : {}),
    ...(author.sameAs?.length ? { sameAs: [...author.sameAs] } : {}),
  };
}

export function buildOrganizationJsonLd(
  input: OrganizationJsonLdInput,
): Record<string, unknown> {
  const defaultSameAs = externalPlatformLinks.map((link) => link.href);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: input.name,
    url: input.url,
    ...(input.description ? { description: input.description } : {}),
    sameAs: [...(input.sameAs ?? defaultSameAs)],
    ...(input.founder ? { founder: buildPersonNode(input.founder) } : {}),
  };
}

export function buildWebSiteJsonLd(input: WebSiteJsonLdInput): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: input.name,
    url: input.url,
    description: input.description,
    ...(input.author ? { author: buildPersonNode(input.author) } : {}),
  };
}

export type BlogPostingJsonLdInput = {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  keywords?: readonly string[];
};

export type BlogJsonLdInput = {
  name: string;
  url: string;
  description?: string;
  sameAs?: readonly string[];
  author: PersonJsonLdInput;
  posts: readonly BlogPostingJsonLdInput[];
};

export function buildBlogJsonLd(input: BlogJsonLdInput): Record<string, unknown> {
  const authorNode = buildPersonNode(input.author);
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: input.name,
    url: input.url,
    description: input.description,
    ...(input.sameAs?.length ? { sameAs: [...input.sameAs] } : {}),
    author: authorNode,
    blogPost: input.posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.headline,
      description: post.description,
      url: post.url,
      datePublished: post.datePublished,
      ...(post.keywords?.length ? { keywords: post.keywords.join(", ") } : {}),
      author: authorNode,
    })),
  };
}

export function jsonLdScriptProps(data: unknown): {
  type: "application/ld+json";
  dangerouslySetInnerHTML: { __html: string };
} {
  return {
    type: "application/ld+json",
    dangerouslySetInnerHTML: { __html: serializeForInlineScript(data) },
  };
}
