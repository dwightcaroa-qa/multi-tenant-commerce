import { describe, expect, it } from 'vitest';
import type { Product } from '@/lib/products';
import { availableSizes, productSizes } from '@/lib/product-sizes';
import { filterProducts } from '@/lib/variants';

const base: Product = {
  id: 'p',
  brand: 'Nike',
  model: 'CODIGO 45',
  size: '',
  condition: 'COMO NUEVAS',
  price: 25000,
  image: '',
  category: 'zapatillas',
  stock: 1,
};

describe('Storefront size detection and filtering', () => {
  it('detects and normalizes sizes from size field, badge/condition, title, attributes, and variants without duplicates', () => {
    const items: Product[] = [
      { ...base, id: '1', size: 'TALLA 38 (24CM)' },
      { ...base, id: '2', size: 'Talla 38 (24 cm)' },
      { ...base, id: '3', size: 'COMO NUEVA', condition: 'TALLA 37 (23CM)' },
      { ...base, id: '4', size: '36,5' },
      { ...base, id: '5', model: 'Running Pro Talla 40.5 (26 cm )', size: '' },
      { ...base, id: '6', attributes: { Talla: '34' }, size: '' },
    ];

    expect(availableSizes(items)).toEqual(['34', '36.5', '37', '38', '40.5']);
    expect(productSizes(items[2]!)).toEqual(['37']);
    expect(productSizes(items[4]!)).toEqual(['40.5']);
  });

  it('ignores product codes and condition text that are not sizes', () => {
    const coded: Product = {
      ...base,
      brand: 'Adidas',
      model: 'CODIGO 45 NIMBUS 20',
      size: 'CODIGO 118 #R94',
      condition: 'COMO NUEVAS',
    };
    expect(productSizes(coded)).toEqual([]);
  });

  it('sorts clothing sizes in garment order and skips sold-out variants', () => {
    const apparel: Product = {
      ...base,
      size: 'CODIGO Y299',
      variants: [
        { id: 'v1', label: 'L-XL / NEGRO', options: { talla: 'L-XL', color: 'NEGRO' }, stock: 2 },
        { id: 'v2', label: 'S-M / NEGRO', options: { talla: 'S-M', color: 'NEGRO' }, stock: 1 },
        { id: 'v3', label: 'ESTANDAR / AZUL', options: { talla: 'ESTANDAR', color: 'AZUL' }, stock: 1 },
        { id: 'v4', label: 'XS / ROJO', options: { talla: 'XS', color: 'ROJO' }, stock: 1, reserved: 1 },
      ],
    };

    expect(availableSizes([apparel], ['talla', 'color'])).toEqual(['S-M', 'L-XL', 'ESTÁNDAR']);
  });

  it('combines size filtering with min/max price and sorting', () => {
    const items: Product[] = [
      { ...base, id: 'a', size: 'TALLA 37 (23CM)', price: 32000 },
      { ...base, id: 'b', size: 'COMO NUEVA', condition: 'TALLA 37 (22.5CM)', price: 18000 },
      { ...base, id: 'c', size: 'TALLA 38 (24CM)', price: 20000 },
    ];

    const filtered = filterProducts(items, { size: '37', min: 15000, max: 35000, options: {}, attributes: {} }, 'precio-asc');
    expect(filtered.map((p) => p.id)).toEqual(['b', 'a']);

    const empty = filterProducts(items, { size: '37', min: 40000, options: {}, attributes: {} }, 'nuevos');
    expect(empty).toEqual([]);
  });
});