import { Suspense } from "react";
import { CatalogToolbar } from "@/components/shop/CatalogToolbar";
import { ProductCard } from "@/components/shop/ProductCard";
import {
  buildProductWhere,
  getProducts,
  listItemMinMaxPrice,
} from "@/lib/catalog";
import { formatARS } from "@/lib/money";
import { prisma } from "@/lib/prisma";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Category = { slug: string; name: string };

const DEFAULT_CATEGORIES: Category[] = [
  { slug: "remeras", name: "Remeras" },
  { slug: "buzos", name: "Buzos" },
  { slug: "camperas", name: "Camperas" },
  { slug: "shorts", name: "Shorts" },
  { slug: "pantalones", name: "Pantalones" },
  { slug: "zapatillas", name: "Zapatillas" },
  { slug: "lentes", name: "Lentes" },
  { slug: "ojotas", name: "Ojotas" },
  { slug: "relojes", name: "Relojes" },
  { slug: "gorras", name: "Gorras" },
];

function parseFilters(sp: Record<string, string | string[] | undefined>) {
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const brand = typeof sp.brand === "string" ? sp.brand : undefined;
  const size = typeof sp.size === "string" ? sp.size : undefined;
  const sort =
    sp.sort === "price_asc" || sp.sort === "price_desc"
      ? sp.sort
      : undefined;

  return {
    q,
    category,
    brand,
    size,
    sort,
  };
}

export default async function CatalogPage(props: { searchParams: SearchParams }) {
  const sp = await props.searchParams;
  const filters = parseFilters(sp);
  const [products, dbCategories, totalCount] = await Promise.all([
    getProducts(filters),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.count({ where: buildProductWhere(filters) }),
  ]);
  const categories = [
    ...DEFAULT_CATEGORIES,
    ...dbCategories.filter(
      (dbCategory) =>
        !DEFAULT_CATEGORIES.some(
          (defaultCategory) => defaultCategory.slug === dbCategory.slug,
        ),
    ),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <header className="mb-10">
        <h1 className="text-2xl font-medium text-white md:text-3xl">Catálogo</h1>
        <p className="mt-2 text-sm text-zinc-500">
          {totalCount} producto{totalCount === 1 ? "" : "s"}
        </p>
      </header>

      <Suspense
        fallback={
          <div className="mb-8 h-40 animate-pulse rounded-2xl border border-zinc-900 bg-zinc-950/50" />
        }
      >
        <div className="mb-8">
          <CatalogToolbar categories={categories} />
        </div>
      </Suspense>

      <div>
        {products.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No hay resultados. Probá ajustar filtros o la búsqueda.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((p) => {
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
        )}
      </div>
    </div>
  );
}
