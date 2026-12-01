export {
  authorProfile,
  defaultDescription,
  externalPlatformLinks,
  siteName,
  titleMaxLength,
  descriptionMaxLength,
  truncateMeta,
} from "./config";
export { buildPageMetadata, type PageMetadataInput } from "./metadata";
export {
  buildBlogJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildProductJsonLd,
  buildCollectionJsonLd,
  buildWebSiteJsonLd,
  jsonLdScriptProps,
  serializeForInlineScript,
  type BlogJsonLdInput,
  type BlogPostingJsonLdInput,
  type BreadcrumbItemInput,
  type CollectionItemJsonLdInput,
  type FaqItemInput,
  type OrganizationJsonLdInput,
  type PersonJsonLdInput,
  type ProductJsonLdInput,
  type ProductOfferJsonLdInput,
  type CollectionJsonLdInput,
  type WebSiteJsonLdInput,
} from "./json-ld";
export {
  buildCanonicalUrl,
  buildHreflangAlternates,
  resolveSiteOrigin,
  type HreflangAlternate,
} from "./hreflang";
