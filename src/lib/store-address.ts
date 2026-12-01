/** Human-entered local addresses never determine the public storefront URL. */
export const PUBLISHED_STOREFRONT_ORIGIN = 'https://shopeeclik.lovable.app';

const PRIVATE_HOST = /^(?:(?:id-)?preview--.+\.lovable\.app|.+\.lovableproject(?:-dev)?\.com|localhost|127\.0\.0\.1|0\.0\.0\.0)$/i;

export function publicStorefrontOrigin(origin?: string): string {
  if (!origin) return PUBLISHED_STOREFRONT_ORIGIN;
  try {
    const parsed = new URL(origin);
    if (PRIVATE_HOST.test(parsed.hostname)) return PUBLISHED_STOREFRONT_ORIGIN;
    return parsed.origin;
  } catch {
    return PUBLISHED_STOREFRONT_ORIGIN;
  }
}

export function storefrontUrl(origin: string, slug: string): string {
  return `${publicStorefrontOrigin(origin).replace(/\/+$/, '')}/tienda/${encodeURIComponent(slug)}`;
}

export function adminAccessUrl(origin: string): string {
  return `${publicStorefrontOrigin(origin).replace(/\/+$/, '')}/auth?redirect=/admin`;
}

export function storefrontSlug(name: string, existing: readonly string[] = []): string {
  const base = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/g, '') || 'tienda';
  let candidate = base;
  let suffix = 2;
  while (existing.includes(candidate)) candidate = `${base}-${suffix++}`;
  return candidate;
}