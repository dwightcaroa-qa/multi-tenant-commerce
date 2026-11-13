import { products, type Product } from './products';

export function mergeCatalog(rows: Product[], legacySamples = false): Product[] {
  return rows.filter(p => !p.deleted).map(p => ({ ...p, image: p.image || (legacySamples ? products.find(sample => sample.id === p.id)?.image ?? '' : '') }));
}