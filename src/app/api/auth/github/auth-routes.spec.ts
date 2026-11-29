import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CONSUMER_SESSION_COOKIE,
  signConsumerSession,
} from "@/platform/security/consumer-session";
import { issueOAuthState } from "@/platform/security/oauth-state";

const SESSION_SECRET = "test-consumer-session-secret-32-chars-min";
const CART_SECRET = "test-cart-cookie-secret-32-chars-minimum";

const mockEnv = vi.hoisted(() => ({
  NODE_ENV: "production" as "development" | "test" | "production",
  MARKET: "au" as "au" | "sg" | "us",
  APP_ORIGIN: "https://e-pig-au-sandbox.netlify.app" as string | undefined,
  DATABASE_URL: "postgresql://user:pass@host/db" as string | undefined,
  CART_COOKIE_SECRET: "test-cart-cookie-secret-32-chars-minimum" as string | undefined,
  GITHUB_CLIENT_ID: "client-id" as string | undefined,
  GITHUB_CLIENT_SECRET: "client-secret" as string | undefined,
  GITHUB_OAUTH_REDIRECT_URL:
    "https://e-pig-au-sandbox.netlify.app/api/auth/github/callback" as string | undefined,
  CONSUMER_SESSION_SECRET: "test-consumer-session-secret-32-chars-min" as string | undefined,
}));

const cookieJar = vi.hoisted(() => new Map<string, string>());
const mockBind = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
const mockListCartIds = vi.hoisted(() => vi.fn().mockResolvedValue(["cart-1"]));
const mockListByCartIds = vi.hoisted(() => vi.fn().mockResolvedValue([]));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
  })),
}));

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return { ...actual, connection: vi.fn(async () => {}) };
});

vi.mock("@/platform/config/env", () => ({ env: mockEnv }));

vi.mock("@/platform/registry", () => ({
  isGitHubAuthEnabled: () =>
    Boolean(
      mockEnv.GITHUB_CLIENT_ID &&
        mockEnv.GITHUB_CLIENT_SECRET &&
        mockEnv.GITHUB_OAUTH_REDIRECT_URL &&
        mockEnv.CONSUMER_SESSION_SECRET,
    ),
  getCommercePool: vi.fn(() => ({ query: vi.fn(), connect: vi.fn() })),
  getCommerce: vi.fn(() => ({
    orders: { listByCartIds: mockListByCartIds },
  })),
}));

vi.mock("@/adapters/consumer/postgres/identity", () => ({
  createConsumerIdentityStore: vi.fn(() => ({
    bind: mockBind,
    listCartIds: mockListCartIds,
  })),
}));

import { GET as callbackGet } from "./callback/route";
import { POST as logoutPost } from "./logout/route";
import { GET as meGet } from "./me/route";
import { GET as consumerOrdersGet } from "../../[market]/consumer/orders/route";

beforeEach(() => {
  cookieJar.clear();
  mockBind.mockClear();
  mockListCartIds.mockClear();
  mockListByCartIds.mockClear();
  mockEnv.NODE_ENV = "production";
  mockEnv.MARKET = "au";
  mockEnv.APP_ORIGIN = "https://e-pig-au-sandbox.netlify.app";
  mockEnv.DATABASE_URL = "postgresql://user:pass@host/db";
  mockEnv.CART_COOKIE_SECRET = CART_SECRET;
  mockEnv.GITHUB_CLIENT_ID = "client-id";
  mockEnv.GITHUB_CLIENT_SECRET = "client-secret";
  mockEnv.GITHUB_OAUTH_REDIRECT_URL =
    "https://e-pig-au-sandbox.netlify.app/api/auth/github/callback";
  mockEnv.CONSUMER_SESSION_SECRET = SESSION_SECRET;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GitHub auth and consumer order routes", () => {
  it("reports enabled=false with private no-store headers when GitHub OAuth is unconfigured", async () => {
    mockEnv.GITHUB_CLIENT_ID = undefined;
    const response = await meGet();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ enabled: false, signed_in: false });
    expect(response.headers.get("cache-control")).toBe("private, no-store, max-age=0");
    expect(response.headers.get("vary")).toBe("Cookie");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("reads a valid signed session cookie on /api/auth/github/me", async () => {
    cookieJar.set(
      CONSUMER_SESSION_COOKIE,
      signConsumerSession({ githubId: "55341019", login: "Lee-NG915" }, SESSION_SECRET),
    );
    const response = await meGet();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      enabled: true,
      signed_in: true,
      github_id: "55341019",
      login: "Lee-NG915",
    });
    expect(response.headers.get("cache-control")).toBe("private, no-store, max-age=0");
  });

  it("rejects cross-site logout requests and clears the session cookie with Secure in production", async () => {
    const crossSite = await logoutPost(
      new Request("https://e-pig-au-sandbox.netlify.app/api/auth/github/logout", {
        method: "POST",
        headers: { origin: "https://evil.example", "sec-fetch-site": "cross-site" },
      }),
    );
    expect(crossSite.status).toBe(403);

    const ok = await logoutPost(
      new Request("https://e-pig-au-sandbox.netlify.app/api/auth/github/logout", {
        method: "POST",
        headers: { origin: "https://e-pig-au-sandbox.netlify.app", "sec-fetch-site": "same-origin" },
      }),
    );
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ signed_out: true });
    const setCookie = ok.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("Secure");
    expect(setCookie).toContain("Max-Age=0");
  });

  it("sets a Secure HttpOnly cookie and redirects directly to APP_ORIGIN/{market} on callback", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ access_token: "gho_test" }), { status: 200 }),
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ id: 55341019, login: "Lee-NG915" }), { status: 200 }),
        ),
    );
    const state = issueOAuthState(SESSION_SECRET);
    const response = await callbackGet(
      new Request(
        `https://internal-host.netlify.app/api/auth/github/callback?code=abc&state=${encodeURIComponent(state)}`,
      ),
    );
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://e-pig-au-sandbox.netlify.app/au");
    expect(response.headers.get("cache-control")).toBe("private, no-store, max-age=0");
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${CONSUMER_SESSION_COOKIE}=`);
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("Secure");
  });

  it("enforces active market and private no-store headers on /api/[market]/consumer/orders", async () => {
    const wrongMarket = await consumerOrdersGet(
      new Request("https://e-pig-au-sandbox.netlify.app/api/sg/consumer/orders"),
      { params: Promise.resolve({ market: "sg" }) },
    );
    expect(wrongMarket.status).toBe(404);
    expect(wrongMarket.headers.get("cache-control")).toBe("private, no-store, max-age=0");

    const signedOut = await consumerOrdersGet(
      new Request("https://e-pig-au-sandbox.netlify.app/api/au/consumer/orders"),
      { params: Promise.resolve({ market: "au" }) },
    );
    expect(signedOut.status).toBe(401);

    cookieJar.set(
      CONSUMER_SESSION_COOKIE,
      signConsumerSession({ githubId: "55341019", login: "Lee-NG915" }, SESSION_SECRET),
    );
    mockListByCartIds.mockResolvedValue([{ id: "ord-1" }]);
    const ok = await consumerOrdersGet(
      new Request("https://e-pig-au-sandbox.netlify.app/api/au/consumer/orders"),
      { params: Promise.resolve({ market: "au" }) },
    );
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ orders: [{ id: "ord-1" }] });
    expect(ok.headers.get("cache-control")).toBe("private, no-store, max-age=0");
  });
});
