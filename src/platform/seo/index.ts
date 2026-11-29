export {
  authorProfile,
  defaultDescription,
  siteName,
  titleMaxLength,
  descriptionMaxLength,
  truncateMeta,
} from "./config";
export { buildPageMetadata, type PageMetadataInput } from "./metadata";
export {
  buildBlogJsonLd,
  buildProductJsonLd,
  buildCollectionJsonLd,
  buildWebSiteJsonLd,
  jsonLdScriptProps,
  serializeForInlineScript,
  type BlogJsonLdInput,
  type BlogPostingJsonLdInput,
  type PersonJsonLdInput,
  type ProductJsonLdInput,
  type CollectionJsonLdInput,
  type WebSiteJsonLdInput,
} from "./json-ld";
export {
  buildCanonicalUrl,
  buildHreflangAlternates,
  type HreflangAlternate,
} from "./hreflang";
