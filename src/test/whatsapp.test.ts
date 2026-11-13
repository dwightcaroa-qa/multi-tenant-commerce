import { it, expect } from 'vitest';
import { whatsappOrder } from '@/lib/whatsapp';
import { products } from '@/lib/products';

it('sends purchases to the specified WhatsApp number', () => {
  const p = products.find(p => p.id === 'p1');
  if (!p) throw new Error('Missing sample');
  expect(new URL(whatsappOrder([{ product: p, qty: 1 }], 'https://shop.example')).pathname).toBe('/56978678796');
});
it('includes the requested model photo link and bank transfer request', () => {
  const p = products.find(p => p.id === 'p1');
  if (!p) throw new Error('Missing sample');
  const text = new URL(whatsappOrder([{ product: p, qty: 2 }], 'https://shop.example')).searchParams.get('text');
  expect(text).toContain('New Balance 990v3 Grey');
  expect(text).toContain('https://shop.example/producto/p1');
  expect(text).toContain('Cantidad: 2');
  expect(text).toContain('$109.980');
  expect(text).toContain('datos bancarios');
});
it('uses each tenant WhatsApp and permanent product address', () => {
  const p = products[0]; if (!p) throw new Error('Missing sample');
  const url = new URL(whatsappOrder([{ product: { ...p, store_id: 'store-b' }, qty: 1 }], 'https://shop.example', '15551234567', 'marca-b'));
  expect(url.pathname).toBe('/15551234567');
  expect(url.searchParams.get('text')).toContain('https://shop.example/tienda/marca-b/producto/p1');
});
it('rejects mixed-store orders', () => {
  const a = products[0]; const b = products[1]; if (!a || !b) throw new Error('Missing samples');
  expect(() => whatsappOrder([{product:{...a,store_id:'a'},qty:1},{product:{...b,store_id:'b'},qty:1}], 'https://shop.example')).toThrow('una sola tienda');
});