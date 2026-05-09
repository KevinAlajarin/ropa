import type { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";

const productAdminInclude = {
  category: true,
  images: { orderBy: { position: "asc" as const } },
  variants: true,
} satisfies Prisma.ProductInclude;

type ProductAdmin = Prisma.ProductGetPayload<{
  include: typeof productAdminInclude;
}>;

function serializeProduct(p: ProductAdmin) {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    slug: p.slug,
    description: p.description,
    basePrice: Number(p.basePrice),
    isOnSale: p.isOnSale,
    salePrice: p.salePrice != null ? Number(p.salePrice) : null,
    categoryId: p.categoryId,
    category: p.category,
    images: p.images.map((i) => ({
      id: i.id,
      url: i.url,
      alt: i.alt,
      position: i.position,
    })),
    variants: p.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      size: v.size,
      color: v.color,
      colorHex: v.colorHex,
      stock: v.stock,
      priceOverride: v.priceOverride != null ? Number(v.priceOverride) : null,
    })),
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    include: productAdminInclude,
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ products: products.map(serializeProduct) });
}

const createSchema = z.object({
  name: z.string().min(1),
  brand: z.string().min(1).max(60).optional(),
  slug: z.string().min(1).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().min(1),
  basePrice: z.number().positive(),
  isOnSale: z.boolean().optional(),
  salePrice: z.number().positive().nullable().optional(),
  categoryId: z.string().min(1),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        alt: z.string().optional(),
      }),
    )
    .min(1),
  variants: z
    .array(
      z.object({
        size: z.string().nullable().optional(),
        color: z.string().nullable().optional(),
        colorHex: z.string().nullable().optional(),
        stock: z.number().int().min(0),
        priceOverride: z.number().positive().nullable().optional(),
        sku: z.string().nullable().optional(),
      }),
    )
    .min(1),
});

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }
  const d = parsed.data;

  try {
    const product = await prisma.product.create({
      data: {
        name: d.name,
        brand: d.brand ?? null,
        slug: d.slug,
        description: d.description,
        basePrice: d.basePrice,
        isOnSale: d.isOnSale ?? false,
        salePrice: d.salePrice ?? null,
        categoryId: d.categoryId,
        images: {
          create: d.images.map((img, i) => ({
            url: img.url,
            alt: img.alt ?? d.name,
            position: i,
          })),
        },
        variants: {
          create: d.variants.map((v) => ({
            size: v.size ?? null,
            color: v.color ?? null,
            colorHex: v.colorHex ?? null,
            stock: v.stock,
            priceOverride: v.priceOverride ?? null,
            sku: v.sku ?? null,
          })),
        },
      },
      include: productAdminInclude,
    });
    return NextResponse.json({ product: serializeProduct(product) });
  } catch {
    return NextResponse.json(
      { error: "No se pudo crear (¿slug duplicado?)" },
      { status: 400 },
    );
  }
}
