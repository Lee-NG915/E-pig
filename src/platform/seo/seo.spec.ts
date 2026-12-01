import { describe, expect, it } from "vitest";

import {
  authorProfile,
  buildBlogJsonLd,
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildCollectionJsonLd,
  buildFaqJsonLd,
  buildHreflangAlternates,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildProductJsonLd,
  buildWebSiteJsonLd,
  externalPlatformLinks,
  resolveSiteOrigin,
  serializeForInlineScript,
  truncateMeta,
} from "./index";

describe("seo helpers", () => {
  it("truncates meta strings with ellipsis", () => {
    expect(truncateMeta("a".repeat(10), 8)).toBe(`${"a".repeat(7)}…`);
  });

  it("builds page metadata with canonical", () => {
    const meta = buildPageMetadata({
      title: "Sofa",
      description: "A comfortable sofa",
      canonicalUrl: "https://sg.e-pig.local/p/sofa",
    });
    expect(meta.title).toBe("Sofa");
    expect(meta.alternates?.canonical).toBe("https://sg.e-pig.local/p/sofa");
  });

  it("escapes script breakers in JSON-LD", () => {
    const html = serializeForInlineScript({ x: "</script><script>alert(1)" });
    expect(html.includes("</script>")).toBe(false);
    expect(html.includes("\\u003c")).toBe(true);
    expect(html.includes("\\u003e")).toBe(true);
  });

  it("supports noIndex metadata", () => {
    const meta = buildPageMetadata({ title: "Private", noIndex: true });
    expect(meta.robots).toEqual({ index: false, follow: false });
  });

  it("builds single-SKU Product JSON-LD with brand and Offer", () => {
    const ld = buildProductJsonLd({
      name: "Chair",
      sku: "c-1",
      materials: ["Oak", "Linen"],
      offer: {
        price: 590,
        priceCurrency: "AUD",
        availability: "in-stock",
        url: "https://e-pig-au-sandbox.netlify.app/au/products/chair",
      },
    });
    expect(ld["@type"]).toBe("Product");
    expect(ld.sku).toBe("c-1");
    expect(ld.brand).toEqual({ "@type": "Brand", name: "E-pig" });
    expect(ld.material).toBe("Oak, Linen");
    expect(ld.offers).toMatchObject({
      "@type": "Offer",
      price: "590.00",
      priceCurrency: "AUD",
      availability: "https://schema.org/InStock",
    });
  });

  it("upgrades multi-variant products to ProductGroup JSON-LD", () => {
    const ld = buildProductJsonLd({
      name: "Tamarama Modular Sofa",
      sku: "tamarama",
      variants: [
        {
          name: "Tamarama — Winter Cream",
          sku: "TAM-WC",
          price: 2600,
          priceCurrency: "AUD",
          availability: "in-stock",
        },
        {
          name: "Tamarama — Forest Walk",
          sku: "TAM-FW",
          price: 3550,
          priceCurrency: "AUD",
          availability: "out-of-stock",
        },
      ],
    });
    expect(ld["@type"]).toBe("ProductGroup");
    expect(ld.productGroupID).toBe("tamarama");
    expect(ld.hasVariant).toHaveLength(2);
  });

  it("builds CollectionPage with ItemList, BreadcrumbList, FAQPage, and Organization JSON-LD", () => {
    const col = buildCollectionJsonLd({
      name: "Sofas",
      url: "https://e-pig-au-sandbox.netlify.app/au/collections/sofas",
      items: [{ name: "Tamarama Sofa", url: "https://e-pig-au-sandbox.netlify.app/au/products/tamarama" }],
    });
    expect(col["@type"]).toBe("CollectionPage");
    expect(col.mainEntity).toMatchObject({ "@type": "ItemList", numberOfItems: 1 });

    const crumbs = buildBreadcrumbJsonLd([
      { name: "Home", url: "https://e-pig-au-sandbox.netlify.app/au" },
      { name: "Sofas", url: "https://e-pig-au-sandbox.netlify.app/au/collections/sofas" },
    ]);
    expect(crumbs["@type"]).toBe("BreadcrumbList");
    expect(crumbs.itemListElement).toHaveLength(2);

    const faq = buildFaqJsonLd([{ question: "How fast is assembly?", answer: "Under 20 minutes tool-free." }]);
    expect(faq["@type"]).toBe("FAQPage");

    const org = buildOrganizationJsonLd({
      name: "E-pig",
      url: "https://e-pig-au-sandbox.netlify.app/au",
      founder: { name: authorProfile.name, url: authorProfile.blogUrl, sameAs: authorProfile.sameAs },
    });
    expect(org["@type"]).toBe("Organization");
    expect((org.sameAs as string[]).length).toBe(externalPlatformLinks.length);
  });

  it("resolves public HTTPS APP_ORIGIN for canonicals while preserving registry fallback", () => {
    const alts = buildHreflangAlternates("/");
    expect(alts.map((a) => a.marketId).sort()).toEqual(["au", "sg", "us"]);
    expect(buildCanonicalUrl("sg", "/")).toBe("https://sg.e-pig.local/");
    expect(
      buildCanonicalUrl("au", "/au/collections/sofas", "https://e-pig-au-sandbox.netlify.app/"),
    ).toBe("https://e-pig-au-sandbox.netlify.app/au/collections/sofas");
    expect(resolveSiteOrigin("au", "http://localhost:3000")).toBe("https://au.e-pig.local");
  });

  it("links WebSite and Blog JSON-LD to Color's verified profiles without PII", () => {
    expect(authorProfile.name).toBe("Color");
    expect(JSON.stringify(authorProfile)).not.toContain("李东海");

    const website = buildWebSiteJsonLd({
      name: "E-pig",
      url: "https://e-pig-au-sandbox.netlify.app/au",
      author: {
        name: authorProfile.name,
        url: authorProfile.blogUrl,
        sameAs: authorProfile.sameAs,
      },
    });
    expect(website.author).toMatchObject({
      "@type": "Person",
      name: "Color",
      url: "https://lee-ng915.github.io/cBlog/",
    });

    const blog = buildBlogJsonLd({
      name: "E-pig Engineering Journal",
      url: "https://e-pig-au-sandbox.netlify.app/au/blog",
      sameAs: [authorProfile.blogUrl],
      author: { name: authorProfile.name, url: authorProfile.blogUrl },
      posts: [
        {
          headline: "Shopify Theme Merge",
          description: "Safe three-way merge",
          url: "https://lee-ng915.github.io/cBlog/posts/three-way-theme-merge/",
          datePublished: "2026-11-01",
          keywords: ["Shopify", "DTC"],
        },
      ],
    });
    expect(blog["@type"]).toBe("Blog");
    expect(blog.blogPost).toHaveLength(1);
  });
});
