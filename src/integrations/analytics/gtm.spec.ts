import { describe, expect, it } from "vitest";

import {
  buildGtmBootstrapInlineScript,
  buildGtmNoscriptUrl,
  buildGtmScriptUrl,
  DEFAULT_GTM_CONTAINER_ID,
  resolveGtmContainerId,
} from "./gtm";

describe("GTM container configuration", () => {
  it("enables GTM-K3NNHTWS in production by default while skipping development and test", () => {
    expect(resolveGtmContainerId({ nodeEnv: "development" })).toBeNull();
    expect(resolveGtmContainerId({ nodeEnv: "test" })).toBeNull();
    expect(resolveGtmContainerId({ nodeEnv: "production" })).toBe(DEFAULT_GTM_CONTAINER_ID);
  });

  it("respects explicit override or disable flag and rejects malformed IDs", () => {
    expect(
      resolveGtmContainerId({ configuredId: "GTM-CUSTOM01", nodeEnv: "development" }),
    ).toBe("GTM-CUSTOM01");
    expect(
      resolveGtmContainerId({ configuredId: "disabled", nodeEnv: "production" }),
    ).toBeNull();
    expect(() =>
      resolveGtmContainerId({ configuredId: "G-12345", nodeEnv: "production" }),
    ).toThrow("GTM-XXXXXXX");
  });

  it("builds deterministic Google Tag script URLs and dataLayer bootstrap snippet", () => {
    expect(buildGtmScriptUrl("GTM-K3NNHTWS")).toBe(
      "https://www.googletagmanager.com/gtm.js?id=GTM-K3NNHTWS",
    );
    expect(buildGtmNoscriptUrl("GTM-K3NNHTWS")).toBe(
      "https://www.googletagmanager.com/ns.html?id=GTM-K3NNHTWS",
    );
    expect(buildGtmBootstrapInlineScript()).toContain("window.dataLayer = window.dataLayer || [];");
    expect(buildGtmBootstrapInlineScript()).toContain("gtag('js', new Date());");
  });
});
