import type { Prisma } from "@prisma/client";
import {
  isDbConnectionError,
  isPrismaMissingColumnError,
  prisma,
} from "./prisma";
import { effectiveUnitPrice } from "./pricing";

export type CatalogFilters = {
  q?: string;
  category?: string;
  brand?: string;
  size?: string;
  sort?: "price_asc" | "price_desc";
};

const productInclude = {
  category: true,
  images: { orderBy: { position: "asc" as const }, take: 1 },
  variants: true,
} satisfies Prisma.ProductInclude;

export type ProductListItem = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

export function buildProductWhere(filters: CatalogFilters): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [];

  const q = filters.q?.trim();
  if (q) {
    and.push({
      OR: [
        { name: { contains: q } },
        { description: { contains: q } },
      ],
    });
  }

  if (filters.category) {
    and.push({ category: { slug: filters.category } });
  }

  if (filters.brand) {
    and.push({ brand: filters.brand });
  }

  if (filters.size) {
    and.push({ variants: { some: { size: filters.size } } });
  }

  return and.length ? { AND: and } : {};
}

export async function getProducts(
  filters: CatalogFilters,
): Promise<ProductListItem[]> {
  try {
    const products = await prisma.product.findMany({
      where: buildProductWhere(filters),
      include: productInclude,
      orderBy: { updatedAt: "desc" },
    });

    if (filters.sort === "price_asc") {
      return products.sort(
        (a, b) => listItemFromPrice(a) - listItemFromPrice(b),
      );
    }

    if (filters.sort === "price_desc") {
      return products.sort(
        (a, b) => listItemFromPrice(b) - listItemFromPrice(a),
      );
    }

    return products;
  } catch (error) {
    if (isDbConnectionError(error)) {
      console.error(
        "[catalog] Database is unavailable. Returning empty product list.",
      );
      return [];
    }

    if (
      isPrismaMissingColumnError(error) &&
      process.env.NODE_ENV === "development"
    ) {
      console.error(
        "[catalog] La base no tiene columnas del schema actual. Ejecutá: npm run db:push (y si hace falta npm run db:seed). Luego recargá.",
      );
      return [];
    }

    throw error;
  }
}

export function listItemFromPrice(product: ProductListItem): number {
  const v0 = product.variants[0];
  if (!v0) return 0;
  return effectiveUnitPrice(product, v0);
}

export function listItemMinMaxPrice(product: ProductListItem): {
  min: number;
  max: number;
} {
  const prices = product.variants.map((v) => effectiveUnitPrice(product, v));
  if (!prices.length) return { min: 0, max: 0 };
  return { min: Math.min(...prices), max: Math.max(...prices) };
}
