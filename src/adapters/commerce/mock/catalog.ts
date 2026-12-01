import type {
  Collection,
  ListProductsQuery,
  CatalogPort,
  ProductVariant,
  ProductDetail,
  ProductGalleryImage,
  ProductListItem,
} from "@/core/contracts/commerce/catalog";
import { AppError } from "@/core/errors/errors";
import type { Market } from "@/platform/config/markets";

import { mockProducts, type MockProductRecord } from "./catalog-data";
import tamarama from "./fixtures/showcase/tamarama.json";
import { tamaramaDemoReviews } from "./fixtures/showcase/demo-reviews";

/**
 * Mock CatalogAdapter：本地 typed 数据实现 CatalogPort。
 * 与真实 adapter 共用同一套 contract test（04 §9）；替换后端时业务代码零改动。
 * market 在构造时绑定 —— port 方法本身不感知市场。
 */
const CATEGORY_HANDLES: Record<string, string> = {
  Sofas: "sofas",
  Mattresses: "mattresses",
  "Sofa Beds": "sofa-beds",
  Armchairs: "armchairs",
  Tables: "tables",
  Outdoor: "outdoor",
  "Living Room": "living-room",
  Bedroom: "bedroom",
};

/** fixture 文件名 / 别名 → 类目标题（PLP collection 过滤） */
const FIXTURE_HANDLE_CATEGORIES: Record<string, string> = {
  "sofas-couches": "Sofas",
  sofas: "Sofas",
  mattresses: "Mattresses",
  "sofa-beds": "Sofa Beds",
  armchairs: "Armchairs",
  "coffee-tables-side-tables": "Tables",
  tables: "Tables",
  "outdoor-furniture": "Outdoor",
  outdoor: "Outdoor",
  "living-room": "Living Room",
  bedroom: "Bedroom",
};

export function createMockCatalogAdapter({ market }: { market: Market }): CatalogPort {
  function categoryToHandle(category: string): string {
    return CATEGORY_HANDLES[category] ?? category.toLowerCase().replace(/\s+/g, "-");
  }

  function toVariants(record: MockProductRecord): ProductVariant[] {
    if (record.id === "tamarama-modular-sofa") {
      return tamarama.variants.map(variant => ({
        id: variant.id, sku: variant.sku, label: variant.label,
        options: variant.options, image: variant.image, gallery: variant.gallery,
        dimensions: { ...variant.dimensions, unit: "cm" },
        price: { amount: variant.priceByMarket[market.id], currency: market.currency },
        availability: "in-stock", maxQuantity: 5,
      }));
    }
    const base = {
      price: { amount: record.priceByMarket[market.id], currency: market.currency },
      image: record.image,
      availability: record.availability ?? "in-stock" as const,
      maxQuantity: 5,
    };
    const variants: ProductVariant[] = [{ ...base, id: `${record.id}-default`, sku: `SANDBOX-${record.id}-DEFAULT`, label: record.colour }];
    if (record.id === "bangalow-modular-sofa") {
      variants.push({ ...base, id: `${record.id}-test-option`, sku: `SANDBOX-${record.id}-TEST`, label: "Sandbox test option (not a vendor variant)" });
      variants.push({ ...base, id: `${record.id}-unavailable-test`, sku: `SANDBOX-${record.id}-UNAVAILABLE`, label: "Unavailable sandbox test option", availability: "out-of-stock" });
    }
    return variants;
  }

  function variantColour(record: MockProductRecord, variant: ProductVariant): string {
    return variant.options?.find(option => option.name === "Colour")?.value ?? record.colour;
  }

  function toListItem(record: MockProductRecord, matchingVariants?: ProductVariant[]): ProductListItem {
    const compareAt = record.compareAtByMarket?.[market.id];
    const allVariants = toVariants(record);
    const variants = matchingVariants ?? allVariants;
    const first = variants[0];
    const colour = variantColour(record, first);
    const colours = new Set<string>();
    const variantPreviews = variants.flatMap(variant => {
      const value = variant.options?.find(option => option.name === "Colour")?.value;
      if (!value || colours.has(value)) return [];
      colours.add(value);
      return [{ variantId: variant.id, colour: value, image: variant.image,
        gallery: variant.gallery ?? [{ src: variant.image, alt: `${record.name} — ${variant.label}` }], price: variant.price }];
    });
    return {
      id: record.id,
      slug: record.slug,
      name: record.name,
      category: record.category,
      colour,
      image: first.image,
      variantCount: allVariants.length,
      defaultVariantId: first.id,
      price: first.price,
      gallery: first.gallery ?? toGallery(record),
      ...(variantPreviews.length ? { variantPreviews } : {}),
      ...(compareAt !== undefined && first.id === allVariants[0].id
        ? { compareAt: { amount: compareAt, currency: market.currency } }
        : {}),
    };
  }

  function toGallery(record: MockProductRecord): ProductGalleryImage[] {
    const images = record.gallery?.length ? record.gallery : [{ src: record.image, alt: record.name }];
    return images.filter((image, index) => images.findIndex(other => other.src === image.src) === index);
  }

  return {
    async listProducts(query?: ListProductsQuery): Promise<ProductListItem[]> {
      for (const price of [query?.minPrice, query?.maxPrice]) {
        if (price !== undefined && (!Number.isFinite(price) || price < 0 || price > 1_000_000)) {
          throw new AppError("validation", "Prices must be between 0 and 1,000,000.");
        }
      }
      if (query?.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) {
        throw new AppError("validation", "Minimum price must not exceed maximum price.");
      }
      let records = mockProducts;
      if (query?.category) {
        records = records.filter((record) => record.category === query.category);
      }
      if (query?.collection) {
        const category = FIXTURE_HANDLE_CATEGORIES[query.collection];
        records = records.filter((record) => {
          if (category && record.category === category) return true;
          return categoryToHandle(record.category) === query.collection;
        });
      }
      const colours = query?.colours?.map(colour => colour.trim().toLowerCase());
      let items = records.flatMap(record => {
        const matchingVariants = toVariants(record).filter(variant =>
          (!colours?.length || colours.includes(variantColour(record, variant).toLowerCase())) &&
          (query?.minPrice === undefined || variant.price.amount >= query.minPrice) &&
          (query?.maxPrice === undefined || variant.price.amount <= query.maxPrice) &&
          (!query?.inStockOnly || (variant.availability === "in-stock" && variant.maxQuantity > 0)),
        );
        return matchingVariants.length ? [toListItem(record, matchingVariants)] : [];
      });
      if (query?.sort) {
        items = [...items].sort((a, b) => {
          switch (query.sort) {
            case "price-asc":
              return a.price.amount - b.price.amount;
            case "price-desc":
              return b.price.amount - a.price.amount;
            case "name":
              return a.name.localeCompare(b.name);
            default:
              return 0;
          }
        });
      }
      if (query?.limit !== undefined) {
        items = items.slice(0, query.limit);
      }
      return items;
    },

    async getProduct(id: string): Promise<ProductDetail> {
      const normalizedId = id.startsWith("koala-") ? `epig-${id.slice("koala-".length)}` : id;
      const record = mockProducts.find(
        (product) =>
          product.id === id ||
          product.slug === id ||
          product.id === normalizedId ||
          product.slug === normalizedId,
      );
      if (!record) {
        throw new AppError("not_found", `Product not found: ${id}`);
      }
      return {
        ...toListItem(record),
        description: record.description,
        materials: record.materials,
        gallery: toVariants(record)[0].gallery ?? toGallery(record),

        availability: record.availability ?? "in-stock",
        colourOptions: [],
        variants: toVariants(record),
        ...(record.id === "tamarama-modular-sofa" ? { demoReviews: tamaramaDemoReviews } : {}),
        ...(record.id === "bangalow-modular-sofa" ? { bundleCompanionId: "bangalow-modular-sofa-ottoman" } : {}),
      };
    },

    async listCollections(): Promise<Collection[]> {
      const categories = [...new Set(mockProducts.map((product) => product.category))];
      const derived = categories.map((category) => ({
        handle: categoryToHandle(category),
        title: category,
      }));
      // 显式空集合：使 PLP 空态可经合法 URL 到达（非 notFound）
      return [...derived, { handle: "coming-soon", title: "Coming Soon" }];
    },

    async suggest(query: string): Promise<ProductListItem[]> {
      const normalized = query.trim().toLowerCase();
      if (!normalized) return [];
      return mockProducts
        .filter(
          (product) =>
            product.name.toLowerCase().includes(normalized) ||
            product.category.toLowerCase().includes(normalized),
        )
        .slice(0, 100)
        .map(record => toListItem(record));
    },
  };
}
