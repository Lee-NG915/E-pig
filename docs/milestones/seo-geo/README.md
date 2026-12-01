# Issue #7 — E-pig DTC SEO & GEO 里程碑交付与复盘记录

更新日期：2026-12-01

状态：done

- **关联 Issue**：[#7](https://github.com/Lee-NG915/E-pig/issues/7)
- **交付分支**：`feat/issue-7-dtc-seo-geo`
- **驱动技能**：[`dtc-seo-skill`](https://github.com/Lee-NG915/dtc-seo-skill)（`dtc-seo` / `dtc-seo-audit` / `dtc-seo-storefront` / `dtc-seo-geo-schema`）
- **可视化体检报告**：[`./e-pig-seo-audit.html`](./e-pig-seo-audit.html)

---

## 1. 基线问题 → 落地动作闭环对照

| 优先级 | 基线确定性证据（Observed） | 根因定位 | 落地代码修复与验收结果 |
| :--- | :--- | :--- | :--- |
| **P1** | 线上 `https://e-pig-au-sandbox.netlify.app/au` 输出 `<link rel="canonical" href="https://au.e-pig.local/au">` | `buildCanonicalUrl` 硬编码读取 `markets.ts` 的本地 `.local` 域名，未感知 `APP_ORIGIN` | 新增 `src/platform/seo/server-origin.ts` 与 `resolveSiteOrigin`（并在 `env.ts` 支持 Netlify `URL` 兜底），生产 Canonical 自动对齐部署域名，测试态兼容既有 `.local` 断言 |
| **P1** | `/robots.txt`、`/sitemap.xml`、`/llms.txt` 均返回 `HTTP 404` | 未创建根级发现路由，且 `src/proxy.ts` 会将非 `/api` 根路径 `308` 重定向到 `/{market}/...` | 在 `src/proxy.ts` 放行根级发现端点，新增 `src/app/robots.ts`（显式欢迎 `OAI-SearchBot`、`PerplexityBot`、`Claude-SearchBot` 并拦截 `/cart`/`/checkout`/`/orders`/`/search` 与筛选参数）、`src/app/sitemap.ts` 与 `src/app/llms.txt/route.ts` |
| **P1** | 商品名称、描述、`slug` 与 `source.vendor` 残留源站品牌名 `Koala` / `Kloudcell`；`authorProfile` 含实名 PII | Fixtures 拉取脚本未脱敏 | 全量清洗 `fixtures/koala/*.json` 与 `showcase/tamarama.json` 为自有品牌 `E-pig` / `CloudCell`（在 `catalog.ts` 保留 `koala-*` 兼容读取别名防旧购物车失效）；去除实名 PII，统一绑定 `Color` 的个人博客、GitHub、小红书、抖音与 Storybook 实体外链 |
| **P2** | `/[market]/search` 可被索引，`/collections/coming-soon` 空集合可被索引，`/[market]/help/[slug]` 缺失独立 TDK 与 Canonical | 页面级 Metadata 未全覆盖 | 为 `/search` 与 `coming-soon` 标记 `noindex`，为 `/help/[slug]` 补齐动态 `generateMetadata` 与自引用 Canonical |
| **P2** | PDP JSON-LD 仅含基础字段；PDP 类目纯文本无回链、缺结构化表格与 FAQ；PLP 仅商品卡片网格 | 缺少面向转化与 GEO 引用的语义层 | 升级单规格 `Product + Offer` 与多规格 `ProductGroup`、`CollectionPage + ItemList`、`BreadcrumbList`、`Organization`、`FAQPage` JSON-LD（诚实不伪造演示评价星级）；在 PDP 增加类目面包屑回链、HTML `<table>` 规格表、买家异议证据卡、战略性 FAQ 与 `/compare` 对比工具内链；在 PLP 底部增加选购指南与战略性 FAQ |

---

## 2. AI Test Record

- **Behavior changed**:
  - Canonical origin resolution (`APP_ORIGIN` / Netlify `URL`), proxy pass-through for `/robots.txt` / `/sitemap.xml` / `/llms.txt`, root discovery endpoints, fixture & catalog `E-pig` rebranding + `koala-*` ID alias, Color multi-platform `sameAs` & footer links, rich JSON-LD builders, PDP/PLP SEO & GEO specification/objection/FAQ sections, `/help/[slug]` & `/search` & `coming-soon` metadata.
- **Tests added/updated**:
  - `src/app/seo-discovery.spec.ts`
  - `src/modules/catalog/lib/seo-geo-copy.spec.ts`
  - `src/platform/seo/seo.spec.ts`
  - `src/proxy.spec.ts`
  - `src/adapters/commerce/mock/catalog.spec.ts`
  - `src/adapters/commerce/mock/cart.spec.ts`
  - `src/app/[market]/collections/[slug]/page.spec.ts`
  - `src/modules/catalog/components/product-detail/product-detail.spec.tsx`
  - `src/modules/catalog/components/product-list/product-list.spec.tsx`
  - `src/modules/content/components/site-footer/site-footer.spec.tsx`
- **Tests run**: `pnpm docs:check`, `pnpm typecheck`, `pnpm lint`, `pnpm test` (`71/71` files, `513/513` tests), `pnpm happy-dog:test` (`22/22`), `pnpm test:harness-evals` (`8/8`), `pnpm quality:companions`, `pnpm build`.
- **Result**: `PASS`
- **Failures or gaps**: Local gitignored `.claude/skills/dtc-*` symlinks outside VCS trigger `agent-doctor` warning when external target directory lacks `SKILL.md`; intentionally untouched to keep branch scope pure.
- **Next risk**: After merging to `main` and deploying to Netlify, run live `audit_site.py https://e-pig-au-sandbox.netlify.app/au` to confirm live CDN responses on `/robots.txt`, `/sitemap.xml`, `/llms.txt`, and self-canonicals.
