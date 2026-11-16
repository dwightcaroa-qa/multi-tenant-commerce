import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/products";
import { lineKey } from "@/lib/variants";

interface Line { product: Product; qty: number }
interface CartState {
  lines: Line[];
  storeId: string | null;
  selectStore: (id: string) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (p: Product) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      storeId: null,
      selectStore: (id) => set(s => s.storeId === id ? s : { storeId: id, lines: [], open: false }),
      open: false,
      setOpen: (open) => set({ open }),
      add: (p) =>
        set((s) => {
          if (p.store_id && s.storeId !== p.store_id) return { storeId: p.store_id, lines: [{ product: p, qty: 1 }], open: true };
          const ex = s.lines.find((l) => lineKey(l.product) === lineKey(p));
          return {
            open: true,
            lines: ex
              ? s.lines.map((l) => (lineKey(l.product) === lineKey(p) ? { ...l, qty: l.qty + 1 } : l))
              : [...s.lines, { product: p, qty: 1 }],
          };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => lineKey(l.product) !== id) : s.lines.map((l) => (lineKey(l.product) === id ? { ...l, qty } : l)),
        })),
      clear: () => set({ lines: [] }),
    }),
    { name: "tenant-cart", partialize: (s) => ({ lines: s.lines, storeId: s.storeId }) },
  ),
);

export const cartCount = (lines: Line[]) => lines.reduce((a, l) => a + l.qty, 0);
export const cartTotal = (lines: Line[]) => lines.reduce((a, l) => a + l.qty * l.product.price, 0);
