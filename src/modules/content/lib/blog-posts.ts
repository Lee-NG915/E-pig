export type BlogPost = {
  id: string;
  href: string;
  image: string;
  imageMobile: string;
  imageAlt: string;
  tags: readonly string[];
  title: string;
  description: string;
  publishedAt: string;
  publishedDateIso: string;
  sourceLabel?: string;
  isNew?: boolean;
};

export const personalBlog = {
  name: "Color 手记",
  author: "Dylan (Color)",
  url: "https://lee-ng915.github.io/cBlog/",
  aboutUrl: "https://lee-ng915.github.io/cBlog/about/",
  hubUrl: "https://lee-ng915.github.io/cBlog/posts/engineering-practice-hub/",
} as const;

/**
 * 精选自个人博客「Color 手记」(https://lee-ng915.github.io/cBlog/) 的独立站与工程实践文章。
 * 封面沿用设计稿导出的 public/blog 资源，正文均指向已核验的个人博客原文以集中权重与 SEO 关联。
 */
export const blogPosts: readonly BlogPost[] = [
  {
    id: "shopify-three-way-theme-merge",
    href: "https://lee-ng915.github.io/cBlog/posts/three-way-theme-merge/",
    image: "/blog/card-01.jpg",
    imageMobile: "/blog/card-01-mobile.jpg",
    imageAlt: "Editorial cover for Shopify three-way theme merge engineering note",
    tags: ["Shopify", "Theme Merge", "DTC"],
    title: "Shopify 主题如何安全合并：保留运营配置，也保留开发改动",
    description:
      "解决独立站开发改代码与运营在 Theme Editor 调配置互相覆盖的痛点，用共同祖先三方合并与交付核验兼顾迭代效率与线上配置安全。",
    publishedAt: "1 November 2026",
    publishedDateIso: "2026-11-01",
    sourceLabel: personalBlog.name,
    isNew: true,
  },
  {
    id: "storefront-monorepo-architecture",
    href: "https://lee-ng915.github.io/cBlog/posts/storefront-monorepo-architecture/",
    image: "/blog/card-02.jpg",
    imageMobile: "/blog/card-02-mobile.jpg",
    imageAlt: "Editorial cover for multi-store storefront monorepo architecture",
    tags: ["Shopify", "Monorepo", "Delivery"],
    title: "多店铺主题 Monorepo 架构设计：共享工程流程，独立交付店铺",
    description:
      "拆解多品牌独立站如何在同一仓库内共享规范检查与监控埋点底座，同时彻底隔离各店铺的模板代码、依赖、凭证与发布产物。",
    publishedAt: "4 October 2026",
    publishedDateIso: "2026-10-04",
    sourceLabel: personalBlog.name,
    isNew: true,
  },
  {
    id: "frontend-sentry-five-gaps",
    href: "https://lee-ng915.github.io/cBlog/posts/auto-831538be6e9f34881eebfb5b52f1d74d8cf646bfb48543b453c7c97d9db0954f/",
    image: "/blog/card-03.jpg",
    imageMobile: "/blog/card-03-mobile.jpg",
    imageAlt: "Editorial cover for frontend Sentry observability diagnostics",
    tags: ["Observability", "Sentry", "DTC"],
    title: "后台建了项目，浏览器却没上报：前端 Sentry 接入的五个断层",
    description:
      "顺着配置、构建注入到浏览器 Envelope 传输的完整证据链排查五个常见断层，把线上监控真正做成可定位、可复核的质量闭环。",
    publishedAt: "12 November 2026",
    publishedDateIso: "2026-11-12",
    sourceLabel: personalBlog.name,
    isNew: true,
  },
  {
    id: "ecommerce-architecture-redesign",
    href: "https://lee-ng915.github.io/cBlog/posts/ecommerce-architecture-redesign/",
    image: "/blog/card-04.jpg",
    imageMobile: "/blog/card-04-mobile.jpg",
    imageAlt: "Editorial cover for cross-border ecommerce architecture redesign",
    tags: ["Next.js", "Architecture", "Multi-Market"],
    title: "企业级电商前端平台架构重构：从七年 Legacy 到多端复用",
    description:
      "复盘跨境电商 Web 与 POS 双端平台重构：按 DDD 划分模块边界、用 ESLint 固化依赖方向，并结合功能开关推进渐进式迁移。",
    publishedAt: "20 August 2025",
    publishedDateIso: "2025-08-20",
    sourceLabel: personalBlog.name,
  },
  {
    id: "nextjs-isr-redis-shared-cache",
    href: "https://lee-ng915.github.io/cBlog/posts/nextjs-isr-redis-shared-cache/",
    image: "/blog/card-05.jpg",
    imageMobile: "/blog/card-05-mobile.jpg",
    imageAlt: "Editorial cover for Next.js ISR and Redis shared cache acceleration",
    tags: ["Performance", "Next.js ISR", "Redis"],
    title: "Next.js ISR + Redis 共享缓存：多实例部署下的页面加速方案",
    description:
      "解决多实例部署下 ISR 缓存分裂问题，结合 Redis 分布式共享缓存、本地 LRU 降级与 Webhook 精准失效守住核心加载速度。",
    publishedAt: "27 May 2025",
    publishedDateIso: "2025-05-27",
    sourceLabel: personalBlog.name,
  },
  {
    id: "design-system-cdd-practice",
    href: "https://lee-ng915.github.io/cBlog/posts/design-system-cdd-practice/",
    image: "/blog/card-06.jpg",
    imageMobile: "/blog/card-06-mobile.jpg",
    imageAlt: "Editorial cover for ecommerce design system and Storybook delivery",
    tags: ["Design System", "Storybook", "Chromatic"],
    title: "企业级电商组件库建设实践：从设计系统到工程化交付",
    description:
      "从分层 Design Token 到 Storybook 组件驱动开发与 Chromatic 视觉回归，治理品牌独立站长期迭代中的样式漂移与重复实现。",
    publishedAt: "7 May 2025",
    publishedDateIso: "2025-05-07",
    sourceLabel: personalBlog.name,
  },
] as const;
