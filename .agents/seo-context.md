# SEO & GEO Project Context (`E-pig`)

- **Last Updated**: 2026-12-01
- **Site Mode**: `dtc-store`
- **Primary Domain**: https://e-pig-au-sandbox.netlify.app
- **Tech Stack**: Next.js 16.2 (App Router + `cacheComponents: true` + Turbopack), React 19, TypeScript 6 strict, Tailwind CSS 4
- **Target Markets & Locales**: AU (`en-AU`, AUD — active public deployment), SG (`en-SG`, SGD), US (`en-US`, USD)
- **Brand Terms**: `E-pig`, `Epig`
- **Creator & External Entity Links (`sameAs`)**:
  - Personal Blog (`Color 手记`): https://lee-ng915.github.io/cBlog/
  - GitHub: https://github.com/Lee-NG915
  - Xiaohongshu: https://xhslink.cn/o/AsugcfKUtfw
  - Douyin: https://v.douyin.com/L7FuIx5n0Kw/
  - Design System Storybook: https://6aaa5dc4ac6ac788331d9f01-xmjdptqoqe.chromatic.com/

## Business & Merchandising Core
- **Hero Categories (PLPs)**: `/au/collections/sofas`, `/au/collections/mattresses`, `/au/collections/sofa-beds`, `/au/collections/bedroom`, `/au/collections/living-room`, `/au/collections/tables`, `/au/collections/armchairs`, `/au/collections/outdoor`
- **Flagship Products (PDPs)**: `/au/products/tamarama-modular-sofa`, `/au/products/bangalow-modular-sofa`, `/au/products/epig-luxe-mattress`, `/au/products/epig-sofa-bed`
- **Key Buyer Objections Addressed**:
  1. Apartment lift & narrow doorway clearance (`>= 72 cm` modular cartons)
  2. Tool-free slide-lock home assembly (`15–25 minutes`)
  3. Breathable `CloudCell` foam airflow vs heat retention & partner motion isolation
  4. Honest sandbox checkout boundary (Stripe test cards only, zero real payment or physical dispatch)
- **Product-Led Interactive Tool**: `/[market]/compare` (side-by-side variant dimensions, materials, availability, and market pricing)

## Search Console & Analytics Telemetry
- **Google Tag Manager**: Container `GTM-K3NNHTWS` injected asynchronously in `<head>` (plus `<body>` `<noscript>` fallback for Google Search Console 1-click GTM ownership verification) during `NODE_ENV=production` builds; skipped by default in local `development`/`test` unless `NEXT_PUBLIC_GTM_ID` is explicitly set.
- **Google Search Console Meta Hook**: Optional `GOOGLE_SITE_VERIFICATION` env var supported in `src/app/layout.tsx` alongside GTM ownership verification.
