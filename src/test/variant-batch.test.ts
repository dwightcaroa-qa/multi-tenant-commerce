import { describe, expect, it } from 'vitest';
import { appendBatchVariants, batchOptions, missingBatchOptions } from '@/lib/variant-batch';
import { selectedProduct } from '@/lib/product-options';
import type { Product } from '@/lib/products';

describe('Batch variant entry', () => {
  it('creates several colors for each size', () => {
    expect(batchOptions(['talla', 'color'], { talla: 'M, L', color: 'Negro/Blanco/Verde' })).toEqual([
      { talla: 'M', color: 'Negro' }, { talla: 'M', color: 'Blanco' }, { talla: 'M', color: 'Verde' },
      { talla: 'L', color: 'Negro' }, { talla: 'L', color: 'Blanco' }, { talla: 'L', color: 'Verde' },
    ]);
  });
  it('creates several sizes for one color, regardless of axis order', () => {
    expect(batchOptions(['color', 'talla'], { color: 'Rojo', talla: 'S/M/L' })).toEqual([
      { color: 'Rojo', talla: 'S' }, { color: 'Rojo', talla: 'M' }, { color: 'Rojo', talla: 'L' },
    ]);
  });
  it('ignores empty and duplicate entries', () => {
    expect(batchOptions(['talla', 'color'], { talla: ' M /m, M ', color: 'Negro; negro\n' })).toEqual([{ talla: 'M', color: 'Negro' }]);
    expect(batchOptions(['talla', 'color'], { talla: 'M' })).toEqual([]);
  });
  it('preserves existing pooled stock, reservations, prices and IDs', () => {
    const existing = [{ id: 'original', label: 'M / Negro/Blanco', options: { talla: 'M', color: 'Negro/Blanco' }, stock: 5, reserved: 2, price: 14000 }];
    const missing = missingBatchOptions(existing, ['talla', 'color'], { talla: 'M', color: 'negro/Blanco/Verde' });
    expect(missing).toEqual([{ talla: 'M', color: 'Verde' }]);
    const result = appendBatchVariants(existing, missing, ['talla', 'color'], 3, null, () => 'new');
    expect(result[0]).toEqual(existing[0]);
    expect(result[1]).toEqual({ id: 'new', label: 'M / Verde', options: { talla: 'M', color: 'Verde' }, stock: 3, reserved: 0, price: null });
  });
  it('retains dynamic custom axes and avoids repeating generated combinations', () => {
    const axes = ['capacidad', 'acabado'];
    const inputs = { capacidad: '128/256', acabado: 'Mate/Brillo' };
    const created = appendBatchVariants([], batchOptions(axes, inputs), axes, 2, 5000, () => 'id');
    expect(created).toHaveLength(4);
    expect(missingBatchOptions(created, axes, inputs)).toEqual([]);
  });
  it('makes generated size/color choices purchasable separately', () => {
    const variants = appendBatchVariants([], batchOptions(['talla', 'color'], { talla: 'S/M', color: 'Negro/Blanco' }), ['talla', 'color'], 2, null, () => crypto.randomUUID());
    const product: Product = { id: 'batch', brand: 'Marca', model: 'Vestido', size: '', condition: '', price: 14000, category: 'ropa', image: '', variants };
    expect(selectedProduct(product, { talla: 'S', color: 'Blanco' })).toMatchObject({ price: 14000, selected_options: { talla: 'S', color: 'Blanco' } });
  });
});