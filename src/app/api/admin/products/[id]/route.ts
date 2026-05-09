import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  brand: z.string().min(1).max(60).optional(),
  description: z.string().min(1).optional(),
  basePrice: z.number().positive().optional(),
  isOnSale: z.boolean().optional(),
  salePrice: z.number().positive().nullable().optional(),
  categoryId: z.string().min(1).optional(),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        alt: z.string().optional(),
      }),
    )
    .optional(),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        size: z.string().nullable().optional(),
        color: z.string().nullable().optional(),
        colorHex: z.string().nullable().optional(),
        stock: z.number().int().min(0),
        priceOverride: z.number().positive().nullable().optional(),
        sku: z.string().nullable().optional(),
      }),
    )
    .optional(),
});

function serializeProduct(
  p: NonNullable<Awaited<ReturnType<typeof prisma.product.findUnique>>> & {
    category: { id: string; name: string; slug: string };
    images: { id: string; url: string; alt: string | null; position: number }[];
    variants: {
      id: string;
      sku: string | null;
      size: string | null;
      color: string | null;
      colorHex: string | null;
      stock: number;
      priceOverride: import("@prisma/client/runtime/library").Decimal | null;
    }[];
  },
) {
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

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: { orderBy: { position: "asc" } },
      variants: true,
    },
  });
  if (!product) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }
  return NextResponse.json({ product: serializeProduct(product) });
}

export async function PUT(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const json = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }
  const d = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          ...(d.name != null ? { name: d.name } : {}),
          ...(d.brand !== undefined ? { brand: d.brand } : {}),
          ...(d.slug != null ? { slug: d.slug } : {}),
          ...(d.description != null ? { description: d.description } : {}),
          ...(d.basePrice != null ? { basePrice: d.basePrice } : {}),
          ...(d.isOnSale != null ? { isOnSale: d.isOnSale } : {}),
          ...(d.salePrice !== undefined ? { salePrice: d.salePrice } : {}),
          ...(d.categoryId != null ? { categoryId: d.categoryId } : {}),
        },
      });

      if (d.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: d.images.map((img, i) => ({
            productId: id,
            url: img.url,
            alt: img.alt ?? "",
            position: i,
          })),
        });
      }

      if (d.variants) {
        const keptIds = d.variants
          .map((v) => v.id)
          .filter((x): x is string => Boolean(x));

        const removable = await tx.productVariant.findMany({
          where: {
            productId: id,
            ...(keptIds.length > 0 ? { id: { notIn: keptIds } } : {}),
          },
          select: { id: true },
        });
        for (const r of removable) {
          const lines = await tx.orderLine.count({ where: { variantId: r.id } });
          if (lines === 0) {
            await tx.productVariant.delete({ where: { id: r.id } });
          }
        }

        for (const v of d.variants) {
          if (v.id) {
            await tx.productVariant.update({
              where: { id: v.id },
              data: {
                size: v.size ?? null,
                color: v.color ?? null,
                colorHex: v.colorHex ?? null,
                stock: v.stock,
                priceOverride: v.priceOverride ?? null,
                sku: v.sku ?? null,
              },
            });
          } else {
            await tx.productVariant.create({
              data: {
                productId: id,
                size: v.size ?? null,
                color: v.color ?? null,
                colorHex: v.colorHex ?? null,
                stock: v.stock,
                priceOverride: v.priceOverride ?? null,
                sku: v.sku ?? null,
              },
            });
          }
        }
      }
    });

    const product = await prisma.product.findUniqueOrThrow({
      where: { id },
      include: {
        category: true,
        images: { orderBy: { position: "asc" } },
        variants: true,
      },
    });
    return NextResponse.json({ product: serializeProduct(product) });
  } catch {
    return NextResponse.json({ error: "No se pudo actualizar" }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await ctx.params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "No se pudo eliminar" }, { status: 400 });
  }
}
