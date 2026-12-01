import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

import { setLogLevel } from "@/platform/logging/logger";

import { marketIds } from "./markets";

/**
 * 环境变量 schema（04 §2：server/client schema，启动即失败）。
 * 导出为独立常量以便单测直接验证 zod 行为（不触发 createEnv 的进程级解析）。
 */
export const serverEnvSchema = {
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /**
   * 本进程服务哪个市场；非秘密配置本体在 ./markets registry。
   * 开发 / 生产必须显式设置（pnpm dev:au 等）；测试环境缺省回退 au。
   */
  MARKET: z.preprocess((value) => {
    if (value !== undefined && value !== "") return value;
    if (process.env.NODE_ENV === "test" || process.env.VITEST === "true") return "au";
    return value;
  }, z.enum(marketIds)),
  /** commerce adapter 选择；P0 只有 mock，真实后端接入后扩展（如 "custom-rest"） */
  COMMERCE_ADAPTER: z.enum(["mock", "postgres"]).default("mock"),
  DATABASE_URL: z.url().refine(value => /^postgres(?:ql)?:\/\//.test(value), "Use a Postgres connection URL").optional(),
  CART_COOKIE_SECRET: z.string().min(32).optional(),
  /** GitHub OAuth for consumer sign-in. Optional so mock/guest deployments still start. */
  GITHUB_CLIENT_ID: z.string().min(1).optional(),
  GITHUB_CLIENT_SECRET: z.string().min(1).optional(),
  GITHUB_OAUTH_REDIRECT_URL: z.url().optional(),
  /** HMAC secret for the consumer session cookie; >=32 chars when GitHub OAuth is used. */
  CONSUMER_SESSION_SECRET: z.string().min(32).optional(),
  APP_ORIGIN: z.url().refine(value => {
    const url = new URL(value);
    return !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash
      && (url.protocol === "https:" || (url.protocol === "http:" && url.hostname === "localhost"));
  }, "Use an HTTPS origin, or http://localhost for local testing").optional(),
  STRIPE_SECRET_KEY: z.string().startsWith("sk_test_").optional(),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith("whsec_").optional(),
  GOOGLE_SITE_VERIFICATION: z.string().min(1).optional(),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
} as const;

/**
 * 浏览器公开变量 schema。规则（04 §7 Hard Rule）：
 * 永远不要把 server secret 加进 NEXT_PUBLIC_*。
 */
export const clientEnvSchema = {
  NEXT_PUBLIC_GTM_ID: z
    .string()
    .regex(/^(?:GTM-[A-Z0-9]+|disabled|false)$/, "Use a GTM-XXXXXXX container ID or 'disabled'")
    .optional(),
} as const;

export const env = createEnv({
  server: serverEnvSchema,
  client: clientEnvSchema,
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    MARKET: process.env.MARKET,
    COMMERCE_ADAPTER: process.env.COMMERCE_ADAPTER,
    LOG_LEVEL: process.env.LOG_LEVEL,
    DATABASE_URL: process.env.DATABASE_URL,
    CART_COOKIE_SECRET: process.env.CART_COOKIE_SECRET,
    GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID,
    GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET,
    GITHUB_OAUTH_REDIRECT_URL: process.env.GITHUB_OAUTH_REDIRECT_URL,
    CONSUMER_SESSION_SECRET: process.env.CONSUMER_SESSION_SECRET,
    APP_ORIGIN:
      process.env.APP_ORIGIN ||
      (process.env.URL?.startsWith("https://") ? process.env.URL.replace(/\/$/, "") : undefined),
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
    GOOGLE_SITE_VERIFICATION: process.env.GOOGLE_SITE_VERIFICATION,
    NEXT_PUBLIC_GTM_ID: process.env.NEXT_PUBLIC_GTM_ID,
  },
});

// env 是启动期唯一被允许读取进程环境并回写 logger 配置的位置。
setLogLevel(env.LOG_LEVEL);
