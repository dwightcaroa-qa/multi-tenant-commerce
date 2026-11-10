import { products, type Product } from './products';

export function mergeCatalog(overrides: Product[]): Product[] {
  const changes = new Map(overrides.map(p => [p.id, p]));
  return [...products.map(p => changes.get(p.id) ?? p), ...overrides.filter(p => !products.some(original => original.id === p.id))];
}