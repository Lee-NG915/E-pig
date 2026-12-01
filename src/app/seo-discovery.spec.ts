import { describe, expect, it, vi } from "vitest";

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    connection: vi.fn().mockResolvedValue(undefined),
  };
});

vi.mock("@/platform/config/env", () => ({
  env: {
    MARKET: "au",
    COMMERCE_ADAPTER: "mock",
    APP_ORIGIN: "https://e-pig-au-sandbox.netlify.app",
  },
}));

import { GET as getLlmsTxt } from "./llms.txt/route";
import robots from "./robots";
import sitemap from "./sitemap";

describe("SEO & GEO root discovery endpoints", () => {
  it("emits robots.txt rules welcoming AI search bots and referencing public sitemap", async () => {
    const result = await robots();
    expect(result.sitemap).toBe("https://e-pig-au-sandbox.netlify.app/sitemap.xml");
    expect(Array.isArray(result.rules)).toBe(true);
  });

  it("emits sitemap.xml using APP_ORIGIN without coming-soon or Koala slug leaks", async () => {
    const entries = await sitemap();
    expect(entries.length).toBeGreaterThan(20);
    expect(entries[0]?.url).toBe("https://e-pig-au-sandbox.netlify.app/au");
    expect(entries.every((e) => e.url.startsWith("https://e-pig-au-sandbox.netlify.app/au"))).toBe(
      true,
    );
    expect(entries.some((e) => e.url.includes("/coming-soon"))).toBe(false);
    expect(entries.some((e) => e.url.includes("koala-"))).toBe(false);
  });

  it("serves llms.txt markdown with E-pig collections, products, and Color external profiles", async () => {
    const response = await getLlmsTxt();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/plain");
    const body = await response.text();
    expect(body).toContain("# E-pig");
    expect(body).toContain("https://lee-ng915.github.io/cBlog/");
    expect(body).toContain("https://github.com/Lee-NG915");
    expect(body).not.toMatch(/\bKoala\b/i);
  });
});
