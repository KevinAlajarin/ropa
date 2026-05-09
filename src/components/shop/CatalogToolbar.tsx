"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useTransition } from "react";

const CATEGORY_SIZES: Record<string, string[]> = {
  remeras: ["XS", "S", "M", "L", "XL"],
  buzos: ["XS", "S", "M", "L", "XL"],
  camperas: ["XS", "S", "M", "L", "XL"],
  shorts: ["XS", "S", "M", "L", "XL"],
  pantalones: ["38", "39", "40", "41", "42", "43", "44", "45"],
  zapatillas: ["38", "39", "40", "41", "42", "43", "44", "45"],
  lentes: ["Unico"],
  ojotas: ["38", "39", "40", "41", "42", "43", "44", "45"],
  relojes: ["Unico"],
  gorras: ["Unico"],
};

type Category = { slug: string; name: string };
const BRANDS = ["Nike", "Adidas", "Puma", "New Balance", "Vans", "Converse"];

export function CatalogToolbar({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const current = useMemo(() => {
    return {
      q: searchParams.get("q") ?? "",
      category: searchParams.get("category") ?? "",
      brand: searchParams.get("brand") ?? "",
      size: searchParams.get("size") ?? "",
      sort: searchParams.get("sort") ?? "",
    };
  }, [searchParams]);

  const availableSizes = useMemo(() => {
    if (!current.category) return [];
    return CATEGORY_SIZES[current.category] ?? [];
  }, [current.category]);

  const pushParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v === undefined || v === "") next.delete(k);
        else next.set(k, v);
      });
      startTransition(() => {
        router.push(`/catalogo?${next.toString()}`);
      });
    },
    [router, searchParams],
  );

  return (
    <aside className="space-y-5 rounded-2xl border border-zinc-900 bg-zinc-950/40 p-5 text-sm text-zinc-400">
      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
          Categoría
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => pushParams({ category: undefined, size: undefined })}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              !current.category
                ? "border-white bg-white text-black"
                : "border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
            }`}
          >
            Todas
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => pushParams({ category: c.slug, size: undefined })}
              className={`rounded-full border px-3 py-1.5 text-xs transition ${
                current.category === c.slug
                  ? "border-white bg-white text-black"
                  : "border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
          Talle
        </p>
        {!current.category ? (
          <p className="text-xs text-zinc-600">
            Seleccioná una categoría para ver talles disponibles.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => pushParams({ size: undefined })}
              className={`rounded-full border px-3 py-1.5 text-xs transition ${
                !current.size
                  ? "border-white bg-white text-black"
                  : "border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
              }`}
            >
              —
            </button>
            {availableSizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => pushParams({ size: s })}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${
                  current.size === s
                    ? "border-white bg-white text-black"
                    : "border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
          Marca
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => pushParams({ brand: undefined })}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              !current.brand
                ? "border-white bg-white text-black"
                : "border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
            }`}
          >
            Todas
          </button>
          {BRANDS.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => pushParams({ brand })}
              className={`rounded-full border px-3 py-1.5 text-xs transition ${
                current.brand.toLowerCase() === brand.toLowerCase()
                  ? "border-white bg-white text-black"
                  : "border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
          Ordenar por precio
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => pushParams({ sort: undefined })}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              !current.sort
                ? "border-white bg-white text-black"
                : "border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
            }`}
          >
            Relevancia
          </button>
          <button
            type="button"
            onClick={() => pushParams({ sort: "price_asc" })}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              current.sort === "price_asc"
                ? "border-white bg-white text-black"
                : "border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
            }`}
          >
            Menor a mayor
          </button>
          <button
            type="button"
            onClick={() => pushParams({ sort: "price_desc" })}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              current.sort === "price_desc"
                ? "border-white bg-white text-black"
                : "border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
            }`}
          >
            Mayor a menor
          </button>
        </div>
      </div>

      {pending ? (
        <p className="text-[10px] uppercase tracking-widest text-zinc-600">
          Actualizando…
        </p>
      ) : null}
    </aside>
  );
}
