export const siteName = "E-pig";

export const defaultDescription =
  "Modular sofas, breathable CloudCell mattresses, and FSC-certified timber furniture engineered for everyday apartment living.";

export const authorProfile = {
  name: "Color",
  jobTitle: "Full-Stack & DTC Storefront Engineer",
  blogName: "Color 手记",
  blogUrl: "https://lee-ng915.github.io/cBlog/",
  aboutUrl: "https://lee-ng915.github.io/cBlog/about/",
  githubUrl: "https://github.com/Lee-NG915",
  xiaohongshuUrl: "https://xhslink.cn/o/AsugcfKUtfw",
  douyinUrl: "https://v.douyin.com/L7FuIx5n0Kw/",
  storybookUrl: "https://6aaa5dc4ac6ac788331d9f01-xmjdptqoqe.chromatic.com/",
  sameAs: [
    "https://lee-ng915.github.io/cBlog/",
    "https://github.com/Lee-NG915",
    "https://xhslink.cn/o/AsugcfKUtfw",
    "https://v.douyin.com/L7FuIx5n0Kw/",
    "https://6aaa5dc4ac6ac788331d9f01-xmjdptqoqe.chromatic.com/",
  ] as const,
} as const;

export const externalPlatformLinks = [
  { label: authorProfile.blogName, href: authorProfile.blogUrl },
  { label: "GitHub", href: authorProfile.githubUrl },
  { label: "小红书", href: authorProfile.xiaohongshuUrl },
  { label: "抖音", href: authorProfile.douyinUrl },
  { label: "Storybook", href: authorProfile.storybookUrl },
] as const;

export const titleMaxLength = 60;
export const descriptionMaxLength = 160;

export function truncateMeta(value: string, max: number): string {
  const trimmed = value.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}
