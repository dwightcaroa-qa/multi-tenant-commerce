import { describe, expect, it } from 'vitest';
import { storefrontSlug } from '@/lib/store-address';

describe('Store address and generated storefront link', () => {
  it('generates a valid link from a normal store name with accents and spaces', () => {
    expect(storefrontSlug('Calzados Ñandú & Más')).toBe('calzados-nandu-mas');
  });
  it('does not reuse an existing store link', () => {
    expect(storefrontSlug('Segundo Paso', ['segundo-paso', 'segundo-paso-2'])).toBe('segundo-paso-3');
  });
  it('creates a valid fallback for names without URL characters', () => {
    expect(storefrontSlug('👟', ['tienda'])).toBe('tienda-2');
  });
});