import type { Product } from './products';
import { variantAvailable, variantsOf, withVariant, type Variant } from './variants';

export type Selection = Record<string, string>;
export type ProductAxis = { key: string; label: string; values: string[] };
export const splitOptions = (value: string) => [...new Set(value.split('/').map(v => v.trim()).filter(Boolean))];
const axisKey = (value: string) => {
  const key = value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return /^(tallas?|size|sizes)$/.test(key) ? 'talla' : /^(colores?|colou?r)$/.test(key) ? 'color' : key;
};
const normalized = (options: Selection) => Object.fromEntries(Object.entries(options).map(([k, v]) => [axisKey(k), v]));

export function variantOptions(v: Variant, configuredAxes: string[] = []): Selection {
  const options = normalized(v.options ?? {});
  if (Object.values(options).some(Boolean)) return options;
  const axes = configuredAxes.length ? configuredAxes.map(axisKey) : ['opción'];
  if (axes.length === 1) return { [axes[0] ?? 'opción']: v.label };
  const parts = v.label.split('/').map(s => s.trim());
  return Object.fromEntries(axes.map((a, i) => [a, i === axes.length - 1 ? parts.slice(i).join('/') : parts[i] ?? '']));
}

export function productAxes(p: Product, configuredAxes: string[] = []): ProductAxis[] {
  const variants = variantsOf(p);
  const attributes = normalized(p.attributes ?? {});
  const sources = variants.length ? variants.map(v => variantOptions(v, configuredAxes)) : [{ talla: p.size, color: attributes['color'] ?? '' }];
  const keys = [...new Set(sources.flatMap(o => Object.keys(o)))];
  return keys.map(key => ({ key, label: key === 'talla' ? 'Talla' : key === 'color' ? 'Color' : key.charAt(0).toUpperCase() + key.slice(1), values: [...new Set(sources.flatMap(o => splitOptions(o[key] ?? '')))] })).filter(a => a.values.length > 0);
}

export function matchingVariants(p: Product, selection: Selection, configuredAxes: string[] = []) {
  return variantsOf(p).filter(v => {
    const options = variantOptions(v, configuredAxes);
    return Object.entries(selection).every(([key, value]) => !value || splitOptions(options[key] ?? '').includes(value));
  });
}

export function selectedProduct(p: Product, selection: Selection, configuredAxes: string[] = []): Product | null {
  const axes = productAxes(p, configuredAxes);
  if (axes.some(a => !selection[a.key] || !a.values.includes(selection[a.key] ?? ''))) return null;
  const variants = variantsOf(p);
  const chosen = matchingVariants(p, selection, configuredAxes).find(v => variantAvailable(v) > 0);
  if (variants.length && !chosen) return null;
  return { ...(chosen ? withVariant(p, chosen) : p), selected_options: { ...selection } };
}

export function selectionDetails(p: Pick<Product, 'size' | 'selected_options'>) {
  if (p.selected_options && Object.keys(p.selected_options).length) return Object.entries(p.selected_options).map(([k, v]) => `${k === 'talla' ? 'Talla' : k === 'color' ? 'Color' : k}: ${v}`).join(' · ');
  return p.size ? `Variante: ${p.size}` : '';
}

/** Refresh prices/photos without losing the buyer's choices, or reviving removed options. */
export function refreshCartProduct(current: Product, stored: Product, configuredAxes: string[] = []): Product | null {
  const variant = variantsOf(current).find(v => v.id === stored.variant_id);
  if (stored.variant_id && !variant) return null;
  if (stored.selected_options) {
    const sources = variant ? variantOptions(variant, configuredAxes) : { talla: current.size, color: normalized(current.attributes ?? {})['color'] ?? '' };
    if (Object.entries(stored.selected_options).some(([k, v]) => !splitOptions(sources[k] ?? '').includes(v))) return null;
  }
  return { ...(variant ? withVariant(current, variant) : current), ...(stored.selected_options ? { selected_options: stored.selected_options } : {}) };
}

export function orderSelectionNotes(lines: { product: Product; qty: number }[]) {
  return lines.filter(l => l.product.selected_options && Object.keys(l.product.selected_options).length).map(l => `${l.qty} × ${l.product.id}: ${selectionDetails(l.product)}`).join('\n');
}