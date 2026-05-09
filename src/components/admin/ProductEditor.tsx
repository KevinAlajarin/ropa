"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Category = { id: string; name: string; slug: string };

type VariantRow = {
  id?: string;
  size: string;
  color: string;
  colorHex: string;
  stock: string;
  priceOverride: string;
};

const emptyVariant = (): VariantRow => ({
  size: "",
  color: "",
  colorHex: "",
  stock: "0",
  priceOverride: "",
});

export function ProductEditor({ productId }: { productId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(productId);

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [isOnSale, setIsOnSale] = useState(false);
  const [salePrice, setSalePrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageUrls, setImageUrls] = useState("");
  const [variants, setVariants] = useState<VariantRow[]>([emptyVariant()]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const cRes = await fetch("/api/admin/categories");
      const cJson = await cRes.json();
      if (cRes.ok && Array.isArray(cJson.categories)) {
        setCategories(cJson.categories);
        if (!isEdit && cJson.categories[0]) {
          setCategoryId((prev) => prev || cJson.categories[0].id);
        }
      }
      if (!isEdit || !productId) {
        setLoading(false);
        return;
      }
      const pRes = await fetch(`/api/admin/products/${productId}`);
      const pJson = await pRes.json();
      if (!pRes.ok) {
        setError("No se pudo cargar el producto");
        setLoading(false);
        return;
      }
      const p = pJson.product;
      setName(p.name);
      setBrand(p.brand ?? "");
      setSlug(p.slug);
      setDescription(p.description);
      setBasePrice(String(p.basePrice));
      setIsOnSale(p.isOnSale);
      setSalePrice(p.salePrice != null ? String(p.salePrice) : "");
      setCategoryId(p.categoryId);
      setImageUrls(
        (p.images as { url: string }[]).map((i: { url: string }) => i.url).join("\n"),
      );
      setVariants(
        p.variants.length
          ? p.variants.map(
              (v: {
                id: string;
                size: string | null;
                color: string | null;
                colorHex: string | null;
                stock: number;
                priceOverride: number | null;
              }) => ({
                id: v.id,
                size: v.size ?? "",
                color: v.color ?? "",
                colorHex: v.colorHex ?? "",
                stock: String(v.stock),
                priceOverride:
                  v.priceOverride != null ? String(v.priceOverride) : "",
              }),
            )
          : [emptyVariant()],
      );
      setLoading(false);
    })();
  }, [isEdit, productId]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const urls = imageUrls
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const variantPayload = variants.map((v) => ({
      ...(v.id ? { id: v.id } : {}),
      size: v.size.trim() || null,
      color: v.color.trim() || null,
      colorHex: v.colorHex.trim() || null,
      stock: Number(v.stock) || 0,
      priceOverride:
        v.priceOverride.trim() === "" ? null : Number(v.priceOverride),
    }));

    try {
      if (isEdit && productId) {
        const res = await fetch(`/api/admin/products/${productId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            brand: brand.trim() || undefined,
            slug,
            description,
            basePrice: Number(basePrice),
            isOnSale,
            salePrice: salePrice.trim() === "" ? null : Number(salePrice),
            categoryId,
            images: urls.map((url) => ({ url })),
            variants: variantPayload,
          }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(typeof j.error === "string" ? j.error : "Error");
          setSaving(false);
          return;
        }
      } else {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            brand: brand.trim() || undefined,
            slug,
            description,
            basePrice: Number(basePrice),
            isOnSale,
            salePrice: salePrice.trim() === "" ? null : Number(salePrice),
            categoryId,
            images: urls.map((url) => ({ url })),
            variants: variantPayload.map(({ id: _id, ...rest }) => rest),
          }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(typeof j.error === "string" ? j.error : "Error");
          setSaving(false);
          return;
        }
      }
      router.push("/admin/productos");
      router.refresh();
    } catch {
      setError("Error de red");
    }
    setSaving(false);
  }

  if (loading) {
    return <p className="text-sm text-zinc-500">Cargando…</p>;
  }

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-xs uppercase tracking-widest text-zinc-500">
            Nombre
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm outline-none focus:border-zinc-600"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-zinc-500">
            Marca
          </label>
          <input
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Nike, Adidas..."
            className="mt-2 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm outline-none focus:border-zinc-600"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-zinc-500">
            Slug
          </label>
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
            className="mt-2 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm outline-none focus:border-zinc-600"
          />
        </div>
      </div>

      <div>
        <label className="text-xs uppercase tracking-widest text-zinc-500">
          Descripción
        </label>
        <textarea
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-2 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm outline-none focus:border-zinc-600"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="text-xs uppercase tracking-widest text-zinc-500">
            Precio base
          </label>
          <input
            required
            type="number"
            min={1}
            step="1"
            value={basePrice}
            onChange={(e) => setBasePrice(e.target.value)}
            className="mt-2 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm outline-none focus:border-zinc-600"
          />
        </div>
        <div className="flex items-end gap-2 pb-2">
          <label className="flex items-center gap-2 text-xs text-zinc-400">
            <input
              type="checkbox"
              checked={isOnSale}
              onChange={(e) => setIsOnSale(e.target.checked)}
            />
            Oferta
          </label>
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-zinc-500">
            Precio oferta
          </label>
          <input
            type="number"
            min={1}
            step="1"
            value={salePrice}
            onChange={(e) => setSalePrice(e.target.value)}
            disabled={!isOnSale}
            className="mt-2 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm outline-none focus:border-zinc-600 disabled:opacity-40"
          />
        </div>
      </div>

      <div>
        <label className="text-xs uppercase tracking-widest text-zinc-500">
          Categoría
        </label>
        <select
          required
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="mt-2 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm outline-none focus:border-zinc-600"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs uppercase tracking-widest text-zinc-500">
          Imágenes (URL por línea)
        </label>
        <textarea
          required
          rows={3}
          value={imageUrls}
          onChange={(e) => setImageUrls(e.target.value)}
          placeholder="https://..."
          className="mt-2 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm outline-none focus:border-zinc-600"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            Variantes
          </p>
          <button
            type="button"
            className="text-xs text-zinc-400 hover:text-white"
            onClick={() => setVariants((v) => [...v, emptyVariant()])}
          >
            + Fila
          </button>
        </div>
        <div className="space-y-2">
          {variants.map((row, idx) => (
            <div
              key={row.id ?? idx}
              className="grid gap-2 rounded-xl border border-zinc-900 p-3 sm:grid-cols-5"
            >
              <input
                placeholder="Talle"
                value={row.size}
                onChange={(e) => {
                  const next = [...variants];
                  next[idx] = { ...row, size: e.target.value };
                  setVariants(next);
                }}
                className="rounded border border-zinc-800 bg-black px-2 py-1 text-xs outline-none"
              />
              <input
                placeholder="Color"
                value={row.color}
                onChange={(e) => {
                  const next = [...variants];
                  next[idx] = { ...row, color: e.target.value };
                  setVariants(next);
                }}
                className="rounded border border-zinc-800 bg-black px-2 py-1 text-xs outline-none"
              />
              <input
                placeholder="#hex"
                value={row.colorHex}
                onChange={(e) => {
                  const next = [...variants];
                  next[idx] = { ...row, colorHex: e.target.value };
                  setVariants(next);
                }}
                className="rounded border border-zinc-800 bg-black px-2 py-1 text-xs outline-none"
              />
              <input
                placeholder="Stock"
                type="number"
                value={row.stock}
                onChange={(e) => {
                  const next = [...variants];
                  next[idx] = { ...row, stock: e.target.value };
                  setVariants(next);
                }}
                className="rounded border border-zinc-800 bg-black px-2 py-1 text-xs outline-none"
              />
              <div className="flex gap-2">
                <input
                  placeholder="Precio var."
                  type="number"
                  value={row.priceOverride}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx] = { ...row, priceOverride: e.target.value };
                    setVariants(next);
                  }}
                  className="w-full rounded border border-zinc-800 bg-black px-2 py-1 text-xs outline-none"
                />
                <button
                  type="button"
                  className="text-xs text-zinc-600 hover:text-red-400"
                  onClick={() =>
                    setVariants((v) => v.filter((_, i) => i !== idx))
                  }
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200 disabled:opacity-50"
        >
          {saving ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}
