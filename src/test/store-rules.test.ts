import { describe, it, expect } from 'vitest';
import { mergeCatalog } from '@/lib/catalog';
import { products } from '@/lib/products';
import { productSchema } from '@/lib/store.schemas';
import { tenantDesign } from '@/lib/design';
import {
  pruneSelectedIds,
  toggleAllVisibleIds,
  toggleSelectedId,
  visibleSelectedIds,
} from '@/lib/product-selection';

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
  it('does not inject sample products into a new store', () => {
    expect(mergeCatalog([])).toEqual([]);
  });
  it('retains deleted rows out of public catalogs', () => {
    if (!sample) throw new Error('Missing sample');
    expect(mergeCatalog([{ ...sample, deleted: true }])).toEqual([]);
  });
  it('supports categories outside footwear', () => {
    expect(productSchema.parse({ ...products[0], category: 'cosmetica', size: '', condition: '' }).category).toBe('cosmetica');
  });
  it('does not inherit footwear copy for a new brand', () => {
    const design = tenantDesign({}, 'Cosmética', false);
    expect(design.storeName).toBe('Cosmética');
    expect(design.heroText).toBe('');
    expect(design.aboutText).toBe('');
  });

  it('toggles individual and visible products for bulk deletion without including hidden items', () => {
    const first = toggleSelectedId(new Set(), 'p1');
    expect(visibleSelectedIds(first, ['p1', 'p2', 'p3'])).toEqual(['p1']);
    const all = toggleAllVisibleIds(first, ['p1', 'p2', 'p3']);
    expect(visibleSelectedIds(all, ['p1', 'p2', 'p3'])).toEqual(['p1', 'p2', 'p3']);
    // If p2 is hidden by a filter, only visible products remain eligible for bulk deletion.
    expect(visibleSelectedIds(all, ['p1', 'p3'])).toEqual(['p1', 'p3']);
    expect([...toggleAllVisibleIds(all, ['p1', 'p2', 'p3'])]).toEqual([]);
    expect([...pruneSelectedIds(all, ['p1', 'p3'])]).toEqual(['p2']);
  });
});