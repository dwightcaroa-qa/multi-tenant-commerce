import type { Product } from './products';
import { productSizes, sizeKey } from './product-sizes';

export type Variant = { id: string; label: string; options?: Record<string, string>; stock: number; reserved?: number; price?: number | null };
export const LOW_STOCK = 3;

export const variantsOf = (p: Product): Variant[] => (Array.isArray(p.variants) ? (p.variants as Variant[]) : []);
export const variantAvailable = (v: Variant) => Math.max(v.stock - (v.reserved ?? 0), 0);
export const productAvailable = (p: Product) => {
  const vs = variantsOf(p);
  return vs.length ? vs.reduce((a, v) => a + variantAvailable(v), 0) : Math.max((p.stock ?? 0) - (p.reserved ?? 0), 0);
};
export const isLowStock = (units: number) => units > 0 && units <= LOW_STOCK;
/** A product line for one chosen variant: own price (if set) and label. */
export const withVariant = (p: Product, v: Variant): Product => ({ ...p, variant_id: v.id, size: v.label, price: v.price ?? p.price });
export const lineKey = (p: Pick<Product, 'id' | 'variant_id' | 'selected_options'>) => {
  const base = p.variant_id ? `${p.id}:${p.variant_id}` : p.id;
  const options = Object.entries(p.selected_options ?? {}).sort(([a], [b]) => a.localeCompare(b));
  return options.length ? `${base}:${JSON.stringify(options)}` : base;
};

export type Filters = { size?: string | undefined; min?: number | undefined; max?: number | undefined; options: Record<string, string>; attributes: Record<string, string> };
export type Sort = 'nuevos' | 'precio-asc' | 'precio-desc';

export function filterProducts(list: Product[], f: Filters, sort: Sort, configuredAxes: string[] = []) {
  const out = list.filter(p => {
    if (f.min != null && p.price < f.min) return false;
    if (f.max != null && p.price > f.max) return false;
    if (f.size) {
      const wanted = sizeKey(f.size);
      if (!productSizes(p, configuredAxes).some(s => sizeKey(s) === wanted)) return false;
    }
    for (const [axis, value] of Object.entries(f.options)) {
      if (!value) continue;
      if (!variantsOf(p).some(v => v.options?.[axis] === value && variantAvailable(v) > 0)) return false;
    }
    for (const [field, value] of Object.entries(f.attributes)) {
      if (value && (p.attributes as Record<string, string> | undefined)?.[field] !== value) return false;
    }
    return true;
  });
  return out.sort((a, b) => sort === 'precio-asc' ? a.price - b.price : sort === 'precio-desc' ? b.price - a.price : (b.created_at ?? '').localeCompare(a.created_at ?? ''));
}

/** Distinct values per variant axis and attribute field, for filter dropdowns. */
export function filterValues(list: Product[], axes: string[], fields: string[]) {
  const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter((x): x is string => Boolean(x)))].sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
  return {
    options: Object.fromEntries(axes.map(a => [a, uniq(list.flatMap(p => variantsOf(p).map(v => v.options?.[a])))])),
    attributes: Object.fromEntries(fields.map(f => [f, uniq(list.map(p => (p.attributes as Record<string, string> | undefined)?.[f]))])),
  };
}
