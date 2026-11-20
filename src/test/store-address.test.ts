import { describe, expect, it } from 'vitest';
import { storefrontSlug, storefrontUrl } from '@/lib/store-address';

describe('Store address and generated storefront link', () => {
  it('shares the full independent tenant URL on the current host', () => {
    expect(storefrontUrl('https://clikshopp.lovable.app/', 'mi-tienda-urban')).toBe('https://clikshopp.lovable.app/tienda/mi-tienda-urban');
  });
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