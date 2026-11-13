import { describe, expect, it } from 'vitest';
import { demoStore } from '@/lib/demo-store';

describe('Official demonstration store', () => {
  it('designates the existing Segundo Paso tenant, not a new or shared catalog', () => {
    expect(demoStore).toEqual({ slug: 'segundo-paso', name: 'Segundo Paso' });
  });
});