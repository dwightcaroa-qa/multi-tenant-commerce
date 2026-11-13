import { it, expect } from 'vitest';
import { useCart } from '@/stores/cart';
import { products } from '@/lib/products';

it('isolates shopping carts when switching stores', () => {
  useCart.getState().selectStore('a');
  useCart.getState().add({ ...products[0], store_id: 'a' });
  expect(useCart.getState().lines.length).toBe(1);
  useCart.getState().selectStore('b');
  expect(useCart.getState().lines).toEqual([]);
  useCart.getState().add({ ...products[1], store_id: 'b' });
  expect(useCart.getState().lines[0].product.store_id).toBe('b');
});