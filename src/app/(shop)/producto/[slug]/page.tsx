import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartSection } from "@/components/product/AddToCartSection";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductCard } from "@/components/shop/ProductCard";
import { listItemMinMaxPrice } from "@/lib/catalog";
import { formatARS } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { effectiveUnitPrice } from "@/lib/pricing";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });
  if (!product) return { title: "Producto" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: { title: product.name, description: product.description.slice(0, 160) },
  };
}

export default async function ProductPage(props: Props) {
  const { slug } = await props.params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      images: { orderBy: { position: "asc" } },
      variants: true,
    },
  });

  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    include: {
      category: true,
      images: { orderBy: { position: "asc" }, take: 1 },
      variants: true,
    },
    take: 4,
    orderBy: { updatedAt: "desc" },
  });

  const variantOptions = product.variants.map((v) => ({
    id: v.id,
    size: v.size,
    color: v.color,
    colorHex: v.colorHex,
    stock: v.stock,
    unitPrice: effectiveUnitPrice(product, v),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <nav className="mb-8 text-xs uppercase tracking-widest text-zinc-600">
        <Link href="/catalogo" className="hover:text-zinc-400">
          Catálogo
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-400">{product.category.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <ProductGallery
          images={product.images.map((i) => ({
            url: i.url,
            alt: i.alt,
          }))}
          productName={product.name}
        />

        <div className="flex flex-col gap-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">
              {product.category.name}
            </p>
            <h1 className="mt-3 text-3xl font-medium tracking-tight text-white md:text-4xl">
              {product.name}
            </h1>
          </div>

          <p className="text-sm leading-relaxed text-zinc-400">
            {product.description}
          </p>

          <AddToCartSection
            name={product.name}
            variants={variantOptions}
          />
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-24 border-t border-zinc-900 pt-16">
          <h2 className="text-lg font-medium text-white">Relacionados</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => {
              const { min, max } = listItemMinMaxPrice(p);
              const priceLabel =
                min === max
                  ? formatARS(min)
                  : `${formatARS(min)} — ${formatARS(max)}`;
              const img = p.images[0];
              const base = Number(p.basePrice);
              const sale = p.salePrice != null ? Number(p.salePrice) : null;
              const showCompare =
                p.isOnSale && sale != null && sale < base;
              return (
                <ProductCard
                  key={p.id}
                  slug={p.slug}
                  name={p.name}
                  imageUrl={img?.url ?? null}
                  imageAlt={img?.alt ?? p.name}
                  priceLabel={priceLabel}
                  isOnSale={p.isOnSale}
                  secondaryPriceLabel={
                    showCompare ? formatARS(base) : undefined
                  }
                />
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
