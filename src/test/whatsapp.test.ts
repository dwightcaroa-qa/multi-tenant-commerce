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
});import { whatsappSavedOrder } from '@/lib/whatsapp';
import { nextOrderStatuses, orderNumber } from '@/lib/modules';
it('includes order number, buyer and saved total in the WhatsApp message', () => {
  const url = new URL(whatsappSavedOrder({ number: 7, total: 99980, items: [{ product_id: 'p1', name: 'NB 990', variant: '42', qty: 2, unit_price: 49990 }] }, { name: 'Ana', phone: '56911112222' }, 'https://s.cl', '56978678796', 'segundo-paso'));
  const text = url.searchParams.get('text') ?? '';
  expect(text).toContain('#007'); expect(text).toContain('Ana'); expect(text).toContain('Total: $99.980'); expect(text).toContain('Cantidad: 2');
});
it('formats per-store order numbers with three digits', () => { expect(orderNumber(1)).toBe('#001'); expect(orderNumber(12)).toBe('#012'); });
it('only allows Pendiente → Pagado/Cancelado and Pagado → Entregado/Cancelado', () => {
  expect(nextOrderStatuses.pendiente).toEqual(['pagado', 'cancelado']);
  expect(nextOrderStatuses.pagado).toEqual(['entregado', 'cancelado']);
  expect(nextOrderStatuses.entregado).toEqual([]); expect(nextOrderStatuses.cancelado).toEqual([]);
});
