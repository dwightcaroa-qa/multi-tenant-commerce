import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/products";

interface Line { product: Product; qty: number }
interface CartState {
  lines: Line[];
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
      open: false,
      setOpen: (open) => set({ open }),
      add: (p) =>
        set((s) => {
          const ex = s.lines.find((l) => l.product.id === p.id);
          return {
            open: true,
            lines: ex
              ? s.lines.map((l) => (l.product.id === p.id ? { ...l, qty: l.qty + 1 } : l))
              : [...s.lines, { product: p, qty: 1 }],
          };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.product.id !== id) : s.lines.map((l) => (l.product.id === id ? { ...l, qty } : l)),
        })),
      clear: () => set({ lines: [] }),
    }),
    { name: "segundo-paso-cart", partialize: (s) => ({ lines: s.lines }) },
  ),
);

export const cartCount = (lines: Line[]) => lines.reduce((a, l) => a + l.qty, 0);
export const cartTotal = (lines: Line[]) => lines.reduce((a, l) => a + l.qty * l.product.price, 0);
