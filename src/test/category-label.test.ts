import { describe, expect, it } from 'vitest';
import { categoryLabel } from '@/lib/category-label';

describe('category names', () => {
  it('saves category names in uppercase with clean spacing', () => {
    expect(categoryLabel('  zapatillas   de niño ')).toBe('ZAPATILLAS DE NIÑO');
  });
});
