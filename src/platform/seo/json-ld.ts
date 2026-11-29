export type ProductJsonLdInput = {
  name: string;
  description?: string;
  url?: string;
  imageUrl?: string;
  sku?: string;
};

/** Escape for safe embedding inside <script type="application/ld+json">. */
export function serializeForInlineScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function buildProductJsonLd(input: ProductJsonLdInput): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    url: input.url,
    image: input.imageUrl,
    sku: input.sku,
  };
}

export type CollectionJsonLdInput = {
  name: string;
  description?: string;
  url: string;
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
  };
}

export type PersonJsonLdInput = {
  name: string;
  alternateName?: string;
  jobTitle?: string;
  url?: string;
  sameAs?: readonly string[];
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
