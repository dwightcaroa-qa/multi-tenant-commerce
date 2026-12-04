import { splitOptions, variantOptions } from './product-options';
import type { Selection } from './product-options';
import type { Variant } from './variants';

export function batchOptions(axes: string[], inputs: Selection): Selection[] {
  if (!axes.length) return [];
  const values = axes.map(axis => {
    const seen = new Set<string>();
    return (inputs[axis] ?? '').split(/[,/;\n]+/).map(v => v.trim()).filter(v => {
      if (!v || seen.has(v.toLocaleLowerCase('es'))) return false;
      seen.add(v.toLocaleLowerCase('es'));
      return true;
    });
  });
  return axes.reduce<Selection[]>((rows, axis, i) => rows.flatMap(row =>
    (values[i] ?? []).map(value => ({ ...row, [axis]: value }))), [{}]);
}

export function missingBatchOptions(existing: Variant[], axes: string[], inputs: Selection): Selection[] {
  return batchOptions(axes, inputs).filter(candidate => !existing.some(variant => {
    const options = variantOptions(variant, axes);
    return Object.entries(candidate).every(([axis, value]) => {
      const normalizedAxis = axis.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const key = /^(tallas?|size|sizes)$/.test(normalizedAxis) ? 'talla' : /^(colores?|colou?r)$/.test(normalizedAxis) ? 'color' : normalizedAxis;
      return splitOptions(options[key] ?? '').some(option => option.toLocaleLowerCase('es') === value.toLocaleLowerCase('es'));
    });
  }));
}

export function appendBatchVariants(existing: Variant[], options: Selection[], axes: string[], stock: number, price: number | null, createId: () => string): Variant[] {
  if (!Number.isInteger(stock) || stock < 0 || (price !== null && (!Number.isFinite(price) || price < 0))) {
    throw new Error('Revisa el stock y el precio de las combinaciones.');
  }
  return [...existing, ...options.map(selection => ({
    id: createId(), label: axes.map(axis => selection[axis]).join(' / '),
    options: selection, stock, reserved: 0, price,
  }))];
}