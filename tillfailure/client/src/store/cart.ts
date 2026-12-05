import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ProductType } from '../lib/types';

export type CartItem = {
  slug: string;
  name: string;
  type: ProductType;
  priceMxn: number;
  size: string | null;
  quantity: number;
};

export const MAX_QTY = 10;

type CartState = {
  items: CartItem[];
  add: (item: CartItem) => void;
  setQuantity: (slug: string, size: string | null, quantity: number) => void;
  remove: (slug: string, size: string | null) => void;
  clear: () => void;
};

const same = (a: { slug: string; size: string | null }, slug: string, size: string | null) => a.slug === slug && a.size === size;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set((s) => {
          const existing = s.items.find((i) => same(i, item.slug, item.size));
          if (existing) {
            return {
              items: s.items.map((i) =>
                same(i, item.slug, item.size) ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + item.quantity) } : i,
              ),
            };
          }
          return { items: [...s.items, { ...item, quantity: Math.min(MAX_QTY, item.quantity) }] };
        }),
      setQuantity: (slug, size, quantity) =>
        set((s) => ({
          items: s.items.map((i) => (same(i, slug, size) ? { ...i, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) } : i)),
        })),
      remove: (slug, size) => set((s) => ({ items: s.items.filter((i) => !same(i, slug, size)) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'tillfailure-cart', version: 1 },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.quantity, 0);
export const cartSubtotal = (items: CartItem[]) => items.reduce((n, i) => n + i.priceMxn * i.quantity, 0);
