export const siteName = "E-pig";

export const defaultDescription =
  "Lightweight multi-market furniture commerce storefront.";

export const authorProfile = {
  name: "Dylan (Color)",
  alternateName: "李东海",
  jobTitle: "Full-Stack & DTC Storefront Engineer",
  blogName: "Color 手记",
  blogUrl: "https://lee-ng915.github.io/cBlog/",
  aboutUrl: "https://lee-ng915.github.io/cBlog/about/",
  githubUrl: "https://github.com/Lee-NG915",
  sameAs: [
    "https://lee-ng915.github.io/cBlog/",
    "https://github.com/Lee-NG915",
  ] as const,
} as const;

export const titleMaxLength = 60;
export const descriptionMaxLength = 160;

export function truncateMeta(value: string, max: number): string {
  const trimmed = value.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}
