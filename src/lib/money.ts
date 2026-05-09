import type { Decimal } from "@prisma/client/runtime/library";

export function toNumber(value: Decimal | number | string): number {
  if (typeof value === "number") return value;
  return Number(value);
}

export function formatARS(amount: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);
}
