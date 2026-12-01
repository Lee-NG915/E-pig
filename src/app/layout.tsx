import type { Metadata } from "next";
import { ThemeProvider } from "@e-pig/happy-dog/theme";

import { env } from "@/platform/config/env";
import {
  buildGtmBootstrapInlineScript,
  buildGtmNoscriptUrl,
  buildGtmScriptUrl,
  resolveGtmContainerId,
} from "@/integrations/analytics/gtm";

import "./globals.css";

export const metadata: Metadata = {
  title: "E-pig — Furniture for slower days",
  description:
    "A lightweight, local-first ecommerce frontend demo built with Next.js, Tailwind CSS and shadcn/ui.",
  ...(env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: env.GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const gtmId = resolveGtmContainerId({
    configuredId: env.NEXT_PUBLIC_GTM_ID,
    nodeEnv: env.NODE_ENV,
  });

  return (
    // Phase 1 三个 market 均为英语；region-specific locale 在 request-time
    // market boundaries 中用于金额/UI。未来加入非英语市场时升级为 [lang] root layout。
    <html lang="en">
      {gtmId ? (
        <head>
          <script async src={buildGtmScriptUrl(gtmId)} />
          <script
            dangerouslySetInnerHTML={{
              __html: buildGtmBootstrapInlineScript(),
            }}
          />
        </head>
      ) : null}
      <body>
        {gtmId ? (
          <noscript>
            <iframe
              src={buildGtmNoscriptUrl(gtmId)}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="gtm"
            />
          </noscript>
        ) : null}
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
