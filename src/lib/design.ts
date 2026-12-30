import type { CSSProperties } from 'react';

export const displayFonts = ['Archivo Black', 'Bebas Neue', 'Playfair Display', 'Anton', 'Abril Fatface', 'Space Grotesk'] as const;
export const bodyFonts = ['Manrope', 'DM Sans', 'Lora', 'Work Sans', 'Karla', 'Nunito Sans'] as const;
export const fontsHref = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&family=Archivo+Black&family=Bebas+Neue&family=Playfair+Display:wght@700&family=Anton&family=Abril+Fatface&family=Space+Grotesk:wght@700&family=Manrope:wght@400;600;700&family=DM+Sans:wght@400;600;700&family=Lora:wght@400;600&family=Work+Sans:wght@400;600&family=Karla:wght@400;600&family=Nunito+Sans:wght@400;600;700&display=swap';

export const defaultDesign = {
  storeName: 'Segundo Paso',
  announcement: '¡Envíos a todo Chile! · Calzado de segunda mano seleccionado con estilo',
  heroKicker: 'Moda circular',
  heroTitle: 'Pasos con historia. Estilo sin fecha.',
  heroText: 'Calzado vintage revisado a mano, listo para su segunda vida.',
  heroButton: 'Ver colección',
  aboutTitle: 'Sobre nosotros',
  aboutText: 'Seleccionamos, limpiamos y revisamos cada par para darle una segunda vida. Menos desperdicio, más estilo: moda circular hecha en Chile.',
  footerText: 'Envíos a todo Chile',
  displayFont: 'Archivo Black' as string,
  bodyFont: 'Manrope' as string,
  primaryColor: '#c4612f',
  heroImage: '' as string,
  subtitle: '',
  secondaryColor: '#f0f1f3',
  instagram: '',
  tiktok: '',
  facebook: '',
  country: 'CL',
  currency: 'CLP',
  usdReference: '',
  usdRate: '',
};
export type Design = typeof defaultDesign;

export function readDesign(raw: unknown): Design {
  const d = { ...defaultDesign };
  if (raw && typeof raw === 'object') for (const [k, v] of Object.entries(raw)) if (k in d && typeof v === 'string') (d as Record<string, string>)[k] = v;
  if (!(displayFonts as readonly string[]).includes(d.displayFont)) d.displayFont = defaultDesign.displayFont;
  if (!(bodyFonts as readonly string[]).includes(d.bodyFont)) d.bodyFont = defaultDesign.bodyFont;
  if (!/^#[0-9a-f]{6}$/i.test(d.primaryColor)) d.primaryColor = defaultDesign.primaryColor;
  if (!/^#[0-9a-f]{6}$/i.test(d.secondaryColor)) d.secondaryColor = defaultDesign.secondaryColor;
  return d;
}

export const designStyle = (d: Design) => ({
  '--store-font-display': `"${d.displayFont}"`, '--store-font-sans': `"${d.bodyFont}"`, '--primary': d.primaryColor, '--ring': d.primaryColor, '--secondary': d.secondaryColor,
  fontFamily: `"${d.bodyFont}", sans-serif`,
}) as CSSProperties;

export function tenantDesign(raw: unknown, name: string, legacy: boolean): Design {
  const base = legacy ? defaultDesign : { ...defaultDesign, storeName: name, announcement: '', heroKicker: '', heroTitle: name, heroText: '', heroButton: 'Ver productos', aboutTitle: 'Sobre nosotros', aboutText: '', footerText: '', primaryColor: '#176b63' };
  return { ...readDesign({ ...base, ...(raw && typeof raw === 'object' ? raw : {}) }), storeName: name };
}
