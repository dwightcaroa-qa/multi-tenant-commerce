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
});import { filterProducts, isLowStock, productAvailable, withVariant } from '@/lib/variants';
it('keeps different sizes of the same product as separate cart lines', () => {
  const a = products[0]; if (!a) throw new Error('Missing sample');
  useCart.getState().selectStore('v');
  const base = { ...a, store_id: 'v' };
  useCart.getState().add(withVariant(base, { id: 's40', label: '40', stock: 2 }));
  useCart.getState().add(withVariant(base, { id: 's41', label: '41', stock: 2 }));
  expect(useCart.getState().lines.length).toBe(2);
});
it('warns about low stock at 3 units or fewer', () => { expect(isLowStock(3)).toBe(true); expect(isLowStock(4)).toBe(false); expect(isLowStock(0)).toBe(false); });
it('marks a product sold out when every variant has no available stock', () => {
  const a = products[0]; if (!a) throw new Error('Missing sample');
  expect(productAvailable({ ...a, variants: [{ id: 'x', label: '40', stock: 1, reserved: 1 }, { id: 'y', label: '41', stock: 0 }] })).toBe(0);
});
it('uses the variant price when set', () => { const a = products[0]; if (!a) throw new Error('x'); expect(withVariant(a, { id: 'v', label: 'XL', stock: 1, price: 1000 }).price).toBe(1000); });
it('filters by available size and sorts by price', () => {
  const a = products[0]; const b = products[1]; if (!a || !b) throw new Error('x');
  const list = [{ ...a, price: 200, variants: [{ id: '1', label: '42', options: { talla: '42' }, stock: 1 }] }, { ...b, price: 100, variants: [{ id: '2', label: '42', options: { talla: '42' }, stock: 0 }] }];
  expect(filterProducts(list, { options: { talla: '42' }, attributes: {} }, 'precio-asc').map(p => p.price)).toEqual([200]);
  expect(filterProducts(list, { options: {}, attributes: {} }, 'precio-asc').map(p => p.price)).toEqual([100, 200]);
});
