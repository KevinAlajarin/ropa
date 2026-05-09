"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatARS } from "@/lib/money";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export type VariantOption = {
  id: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  stock: number;
  unitPrice: number;
};

export function AddToCartSection({
  name,
  variants,
}: {
  name: string;
  variants: VariantOption[];
}) {
  const hasSizes = useMemo(() => variants.some((v) => v.size), [variants]);
  const sizes = useMemo(() => {
    const s = new Set<string>();
    variants.forEach((v) => {
      if (v.size) s.add(v.size);
    });
    return [...s].sort();
  }, [variants]);

  const [selectedSize, setSelectedSize] = useState<string | null>(
    hasSizes ? sizes[0] ?? null : null,
  );

  const pool = useMemo(() => {
    if (!hasSizes) return variants;
    return variants.filter((v) => v.size === selectedSize);
  }, [hasSizes, selectedSize, variants]);

  const hasColors = useMemo(() => pool.some((v) => v.color), [pool]);
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    if (!pool.length) {
      setSelectedId("");
      return;
    }
    const firstInStock = pool.find((v) => v.stock > 0) ?? pool[0];
    setSelectedId(firstInStock.id);
  }, [pool]);

  const selected = pool.find((v) => v.id === selectedId) ?? pool[0];
  const whatsappUrl = selected
    ? buildWhatsAppUrl(
        `Hola! Me interesa "${name}"${selected.size ? `, talle ${selected.size}` : ""}${selected.color ? `, color ${selected.color}` : ""}.`,
      )
    : buildWhatsAppUrl(`Hola! Me interesa "${name}".`);

  if (!variants.length) {
    return (
      <p className="text-sm text-zinc-500">Este producto no tiene variantes.</p>
    );
  }

  return (
    <div className="space-y-6">
      {hasSizes ? (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
            Talle
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((sz) => {
              const inStock = variants.some((v) => v.size === sz && v.stock > 0);
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`min-w-[2.5rem] rounded-full border px-3 py-2 text-xs transition ${selectedSize === sz ? "border-white text-white" : "border-zinc-800 text-zinc-400 hover:border-zinc-600"} ${!inStock ? "opacity-40" : ""}`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {hasColors ? (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
            Color
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {pool.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedId(v.id)}
                className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs transition ${selectedId === v.id ? "border-white text-white" : "border-zinc-800 text-zinc-400 hover:border-zinc-600"} ${v.stock < 1 ? "opacity-40" : ""}`}
              >
                {v.colorHex ? (
                  <span
                    className="h-3 w-3 rounded-full border border-zinc-700"
                    style={{ background: v.colorHex }}
                  />
                ) : null}
                {v.color ?? "Único"}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {selected ? (
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="text-2xl font-medium text-zinc-50">
            {formatARS(selected.unitPrice)}
          </span>
          <span className="text-xs text-zinc-500">
            {selected.stock > 0
              ? `${selected.stock} disponibles`
              : "Sin stock"}
          </span>
        </div>
      ) : null}

      {whatsappUrl ? (
        <Link
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center rounded-full bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
        >
          Consultar por WhatsApp
        </Link>
      ) : (
        <p className="rounded-xl border border-amber-900/50 bg-amber-950/30 px-4 py-3 text-sm text-amber-100">
          Configurá <code>NEXT_PUBLIC_WHATSAPP_NUMBER</code> para habilitar el
          botón de contacto.
        </p>
      )}
    </div>
  );
}
