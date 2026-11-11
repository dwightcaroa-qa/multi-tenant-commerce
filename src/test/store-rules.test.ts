import { describe, it, expect } from 'vitest';
import { mergeCatalog } from '@/lib/catalog';
import { products } from '@/lib/products';
import { productSchema } from '@/lib/store.schemas';

describe('Store administration', () => {
  const sample = products.find(p => p.id === 'p1');
  it('publishes the changed product price', () => {
    if (!sample) throw new Error('Missing sample product');
    expect(mergeCatalog([{ ...sample, price: 60000 }]).find(p => p.id === 'p1')?.price).toBe(60000);
  });
  it('publishes the changed product photo', () => {
    if (!sample) throw new Error('Missing sample product');
    expect(mergeCatalog([{ ...sample, image: '/updated-photo.jpg' }]).find(p => p.id === 'p1')?.image).toBe('/updated-photo.jpg');
  });
  it('rejects negative prices', () => {
    expect(productSchema.safeParse({ ...products[0], price: -1 }).success).toBe(false);
  });
});