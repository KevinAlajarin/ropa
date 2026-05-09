"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  variantId: string;
  productId: string;
  name: string;
  slug: string;
  image: string | null;
  size: string | null;
  color: string | null;
  unitPrice: number;
  quantity: number;
};

type CartState = {
  items: CartLine[];
  addItem: (line: Omit<CartLine, "quantity"> & { quantity?: number }) => void;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
};

function mergeLine(existing: CartLine, incoming: CartLine): CartLine {
  return {
    ...existing,
    quantity: existing.quantity + incoming.quantity,
  };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (line) => {
        const qty = line.quantity ?? 1;
        const normalized: CartLine = { ...line, quantity: qty };
        set((s) => {
          const idx = s.items.findIndex((i) => i.variantId === normalized.variantId);
          if (idx === -1) return { items: [...s.items, normalized] };
          const next = [...s.items];
          next[idx] = mergeLine(next[idx], normalized);
          return { items: next };
        });
      },
      removeItem: (variantId) =>
        set((s) => ({
          items: s.items.filter((i) => i.variantId !== variantId),
        })),
      setQuantity: (variantId, quantity) => {
        if (quantity < 1) {
          get().removeItem(variantId);
          return;
        }
        set((s) => ({
          items: s.items.map((i) =>
            i.variantId === variantId ? { ...i, quantity } : i,
          ),
        }));
      },
      clear: () => set({ items: [] }),
    }),
    { name: "ropa-cart-v1" },
  ),
);

export function cartSubtotal(items: CartLine[]): number {
  return items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
}
