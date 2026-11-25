import { describe, expect, it } from 'vitest';
import type { Product } from '@/lib/products';
import { matchingVariants, orderSelectionNotes, productAxes, refreshCartProduct, selectedProduct, splitOptions } from '@/lib/product-options';
import { lineKey } from '@/lib/variants';
import { whatsappSavedOrder } from '@/lib/whatsapp';

const product: Product = { id: 'LD51280', store_id: 'keishop', brand: 'Luciana', model: 'Vestido LD51280', size: '', condition: 'NUEVO', price: 14000, image: '', category: 'vestidos', variants: [
  { id: 'm', label: 'M / NEGRO/BLANCO/VERDE', options: { talla: 'M', color: 'NEGRO/BLANCO/VERDE' }, stock: 2 },
  { id: 'l', label: 'L / NEGRO/ROJO', options: { talla: 'L', color: 'NEGRO/ROJO' }, stock: 1, reserved: 1 },
] };

describe('Shared tenant product choices', () => {
  it('splits slash lists into distinct trimmed choices', () => {
    expect(splitOptions('NEGRO / BLANCO/NEGRO / VERDE')).toEqual(['NEGRO', 'BLANCO', 'VERDE']);
  });
  it('exposes independent size and color axes for every tenant', () => {
    for (const store_id of ['keishop', 'segundo-paso', 'future-store']) {
      expect(productAxes({ ...product, store_id })).toEqual([{ key: 'talla', label: 'Talla', values: ['M', 'L'] }, { key: 'color', label: 'Color', values: ['NEGRO', 'BLANCO', 'VERDE', 'ROJO'] }]);
    }
  });
  it('requires one concrete size and color before purchase', () => {
    expect(selectedProduct(product, { talla: 'M' })).toBeNull();
    expect(selectedProduct(product, { talla: 'M', color: 'BLANCO' })).toMatchObject({ variant_id: 'm', price: 14000, selected_options: { talla: 'M', color: 'BLANCO' } });
  });
  it('does not create nonexistent combinations or sell reserved stock', () => {
    expect(selectedProduct(product, { talla: 'M', color: 'ROJO' })).toBeNull();
    expect(selectedProduct(product, { talla: 'L', color: 'NEGRO' })).toBeNull();
    expect(matchingVariants(product, { talla: 'M', color: 'BLANCO' }).map(v => v.id)).toEqual(['m']);
  });
  it('supports slash-separated legacy sizes and colors without fabricating variant IDs', () => {
    const legacy = { ...product, variants: [], size: 'S/M/L', stock: 3, attributes: { Color: 'NEGRO/BLANCO' } };
    expect(selectedProduct(legacy, { talla: 'S', color: 'BLANCO' })).toMatchObject({ selected_options: { talla: 'S', color: 'BLANCO' } });
    expect(selectedProduct(legacy, { talla: 'S', color: 'BLANCO' })?.variant_id).toBeUndefined();
  });
  it('supports label-only variants using configured axes', () => {
    const labelOnly = { ...product, variants: [{ id: 'm', label: 'M / NEGRO/BLANCO', stock: 2 }] };
    expect(selectedProduct(labelOnly, { talla: 'M', color: 'BLANCO' }, ['talla', 'color'])?.variant_id).toBe('m');
  });
  it('keeps two colors of the same variant in separate cart lines', () => {
    const black = selectedProduct(product, { talla: 'M', color: 'NEGRO' });
    const white = selectedProduct(product, { talla: 'M', color: 'BLANCO' });
    if (!black || !white) throw new Error('Missing selected product');
    expect(lineKey(black)).not.toBe(lineKey(white));
  });
  it('preserves choices when refreshing cart prices, rejecting removed colors', () => {
    const white = selectedProduct(product, { talla: 'M', color: 'BLANCO' });
    if (!white) throw new Error('Missing selection');
    expect(refreshCartProduct({ ...product, price: 16000 }, white)).toMatchObject({ price: 16000, selected_options: { talla: 'M', color: 'BLANCO' } });
    expect(refreshCartProduct({ ...product, variants: [{ id: 'm', label: 'M / NEGRO', options: { talla: 'M', color: 'NEGRO' }, stock: 2 }] }, white)).toBeNull();
  });
  it('persists the exact buyer choices in existing order notes', () => {
    const selected = selectedProduct(product, { talla: 'M', color: 'BLANCO' });
    if (!selected) throw new Error('Missing selection');
    expect(orderSelectionNotes([{ product: selected, qty: 1 }])).toBe('1 × LD51280: Talla: M · Color: BLANCO');
  });
  it('sends only the chosen size/color with the server-confirmed price and product code', () => {
    const url = whatsappSavedOrder({ number: 1, total: 14000, items: [{ product_id: 'LD51280', name: 'Luciana Vestido LD51280', variant: 'M / NEGRO/BLANCO/VERDE', qty: 1, unit_price: 14000 }] }, { name: 'Ana', phone: '56911112222' }, 'https://shop.example', '56978678796', 'keishop', '', [{ talla: 'M', color: 'BLANCO' }]);
    const text = new URL(url).searchParams.get('text');
    expect(text).toContain('Talla: M');
    expect(text).toContain('Color: BLANCO');
    expect(text).toContain('Código: LD51280');
    expect(text).toContain('Precio unitario: $14.000');
    expect(text).not.toContain('NEGRO/BLANCO/VERDE');
  });
});