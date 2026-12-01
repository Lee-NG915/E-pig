import { describe, expect, it } from "vitest";

import { categoryToCollectionHandle, getCategorySeoGeoProfile } from "./seo-geo-copy";

describe("seo-geo-copy", () => {
  it("maps product categories to canonical collection handles", () => {
    expect(categoryToCollectionHandle("Sofas")).toBe("sofas");
    expect(categoryToCollectionHandle("Sofa Beds")).toBe("sofa-beds");
    expect(categoryToCollectionHandle("Living Room")).toBe("living-room");
  });

  it("returns E-pig branded buying guides, objection proofs, and 5 strategic FAQs without Koala leaks", () => {
    for (const key of ["Sofas", "Mattresses", "Sofa Beds", "Tables", "Outdoor"]) {
      const profile = getCategorySeoGeoProfile(key);
      expect(profile.metaDescription.length).toBeGreaterThan(50);
      expect(profile.buyingGuideLead.length).toBeGreaterThan(80);
      expect(profile.objections.length).toBeGreaterThanOrEqual(2);
      expect(profile.faqs).toHaveLength(5);
      expect(JSON.stringify(profile)).not.toMatch(/\bKoala\b/i);
    }
  });
});
