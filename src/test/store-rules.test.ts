import { describe, it, expect } from 'vitest';
import { mergeCatalog } from '@/lib/catalog';
import { products } from '@/lib/products';
import { productSchema } from '@/lib/store.schemas';

describe('Store administration', () => {
  it('publishes the changed product price', () => {
    expect(mergeCatalog([{ ...products[0], price: 60000 }]).find(p => p.id === 'p1')?.price).toBe(60000);
  });
  it('publishes the changed product photo', () => {
    expect(mergeCatalog([{ ...products[0], image: '/updated-photo.jpg' }]).find(p => p.id === 'p1')?.image).toBe('/updated-photo.jpg');
  });
  it('rejects negative prices', () => {
    expect(productSchema.safeParse({ ...products[0], price: -1 }).success).toBe(false);
  });
});