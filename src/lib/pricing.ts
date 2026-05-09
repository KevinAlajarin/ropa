import type { Prisma } from "@prisma/client";
import { toNumber } from "./money";

type ProductLike = {
  basePrice: Prisma.Decimal;
  isOnSale: boolean;
  salePrice: Prisma.Decimal | null;
};

type VariantLike = {
  priceOverride: Prisma.Decimal | null;
};

export function effectiveUnitPrice(product: ProductLike, variant: VariantLike): number {
  if (variant.priceOverride) return toNumber(variant.priceOverride);
  if (product.isOnSale && product.salePrice) return toNumber(product.salePrice);
  return toNumber(product.basePrice);
}
