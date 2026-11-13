import { it, expect } from 'vitest';
import { useCart } from '@/stores/cart';
import { products } from '@/lib/products';

it('isolates shopping carts when switching stores', () => {
  const a = products[0]; const b = products[1];
  if (!a || !b) throw new Error('Missing samples');
  useCart.getState().selectStore('a');
  useCart.getState().add({ ...a, store_id: 'a' });
  expect(useCart.getState().lines.length).toBe(1);
  useCart.getState().selectStore('b');
  expect(useCart.getState().lines).toEqual([]);
  useCart.getState().add({ ...b, store_id: 'b' });
  expect(useCart.getState().lines[0]?.product.store_id).toBe('b');
});