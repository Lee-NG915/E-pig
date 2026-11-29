import { describe, expect, it } from "vitest";

import {
  authorProfile,
  buildBlogJsonLd,
  buildCanonicalUrl,
  buildCollectionJsonLd,
  buildHreflangAlternates,
  buildPageMetadata,
  buildProductJsonLd,
  buildWebSiteJsonLd,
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

  it("builds product json-ld", () => {
    const ld = buildProductJsonLd({ name: "Chair", sku: "c-1" });
    expect(ld["@type"]).toBe("Product");
    expect(ld.sku).toBe("c-1");
  });

  it("builds collection and website json-ld", () => {
    expect(buildCollectionJsonLd({ name: "Sofas", url: "https://a/x" })["@type"]).toBe(
      "CollectionPage",
    );
    expect(buildWebSiteJsonLd({ name: "E-pig", url: "https://a/" })["@type"]).toBe("WebSite");
  });

  it("emits hreflang for every registry market host", () => {
    const alts = buildHreflangAlternates("/");
    expect(alts.map((a) => a.marketId).sort()).toEqual(["au", "sg", "us"]);
    expect(buildCanonicalUrl("sg", "/")).toBe("https://sg.e-pig.local/");
  });

  it("links WebSite and Blog JSON-LD to the author personal blog", () => {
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
      name: authorProfile.name,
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
    expect(blog.sameAs).toEqual(["https://lee-ng915.github.io/cBlog/"]);
    expect(blog.blogPost).toHaveLength(1);
  });
});
