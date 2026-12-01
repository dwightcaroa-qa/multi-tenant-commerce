import { describe, expect, it } from 'vitest';
import { PUBLISHED_STOREFRONT_ORIGIN, adminAccessUrl, publicStorefrontOrigin, storefrontSlug, storefrontUrl } from '@/lib/store-address';

describe('Store address and generated storefront link', () => {
  it('uses the public published origin when opened on a private preview or local host', () => {
    expect(storefrontUrl('https://id-preview--1f574f5b-ed49-4059-95b3-f9b9393b0be5.lovable.app', 'keishop')).toBe(`${PUBLISHED_STOREFRONT_ORIGIN}/tienda/keishop`);
    expect(storefrontUrl('https://preview--1f574f5b.lovable.app', 'santiago')).toBe(`${PUBLISHED_STOREFRONT_ORIGIN}/tienda/santiago`);
    expect(storefrontUrl('https://1f574f5b.lovableproject.com', 'segundo-paso')).toBe(`${PUBLISHED_STOREFRONT_ORIGIN}/tienda/segundo-paso`);
    expect(storefrontUrl('http://localhost:8080', 'keishop')).toBe(`${PUBLISHED_STOREFRONT_ORIGIN}/tienda/keishop`);
  });
  it('preserves the published host and custom production domains', () => {
    expect(publicStorefrontOrigin('https://shopeeclik.lovable.app')).toBe('https://shopeeclik.lovable.app');
    expect(storefrontUrl('https://mitienda.cl/', 'mi-tienda-urban')).toBe('https://mitienda.cl/tienda/mi-tienda-urban');
  });
  it('builds the public admin sign-in link using the published origin on preview hosts', () => {
    expect(adminAccessUrl('https://id-preview--1f574f5b-ed49-4059-95b3-f9b9393b0be5.lovable.app')).toBe(`${PUBLISHED_STOREFRONT_ORIGIN}/auth?redirect=/admin`);
    expect(adminAccessUrl('https://mitienda.cl/')).toBe('https://mitienda.cl/auth?redirect=/admin');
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