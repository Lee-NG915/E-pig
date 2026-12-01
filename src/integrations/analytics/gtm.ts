export const DEFAULT_GTM_CONTAINER_ID = "GTM-K3NNHTWS";

const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/;

export function resolveGtmContainerId(options: {
  configuredId?: string;
  nodeEnv?: "development" | "test" | "production";
}): string | null {
  const trimmed = options.configuredId?.trim();
  if (trimmed === "disabled" || trimmed === "false") {
    return null;
  }
  if (trimmed) {
    if (!GTM_ID_PATTERN.test(trimmed)) {
      throw new Error("Invalid GTM container ID; expected GTM-XXXXXXX");
    }
    return trimmed;
  }
  return options.nodeEnv === "production" ? DEFAULT_GTM_CONTAINER_ID : null;
}

export function buildGtmScriptUrl(gtmId: string): string {
  return `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
}

export function buildGtmNoscriptUrl(gtmId: string): string {
  return `https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`;
}

export function buildGtmBootstrapInlineScript(): string {
  return [
    "window.dataLayer = window.dataLayer || [];",
    "function gtag(){dataLayer.push(arguments);}",
    "gtag('js', new Date());",
  ].join("\n");
}
