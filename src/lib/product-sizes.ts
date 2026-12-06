import type { Product } from './products';
import { splitOptions, variantOptions } from './product-options';
import { variantAvailable, variantsOf } from './variants';

const STRIP_PARENS_UNIT = /\(\s*\d+(?:[.,]\d+)?\s*(?:cm|mm|in)\s*\)/gi;
const TAGGED_SIZE_RE =
  /\b(?:tallas?|talles?|size|t\.|n[°º]|nro\.?)\s*[:#-]?\s*((?:(?:eu|us|uk|cl)\s*)?(?:\d{1,2}(?:[.,]\d)?(?:\s*[-/]\s*\d{1,2}(?:[.,]\d)?)*|(?:xxs|xs|xxl|xl|[2-5]xl|s|m|l)(?:\s*[-/]\s*(?:xxs|xs|xxl|xl|[2-5]xl|s|m|l))*|est[aá]ndar|[uú]nica|one\s*size))(?![a-zA-Z0-9áéíóúñÁÉÍÓÚÑ])/gi;

const PURE_NUM = /^\d{1,2}(?:[.,]\d)?(?:\s*-\s*\d{1,2}(?:[.,]\d)?)?$/;
const PURE_SYSTEM_NUM = /^(?:eu|us|uk|cl)\s*\d{1,2}(?:[.,]\d)?$/i;
const PURE_LETTER = /^(?:xxs|xs|xxl|xl|[2-5]xl|s|m|l)(?:\s*-\s*(?:xxs|xs|xxl|xl|[2-5]xl|s|m|l))?$/i;
const PURE_SPECIAL = /^(?:est[aá]ndar|[uú]nica|one\s*size|tu|os)$/i;

const LETTER_ORDER = [
  'XXS', 'XS', 'XS-S', 'S', 'S-M', 'M', 'M-L', 'L', 'L-XL', 'XL', 'XL-XXL', 'XXL', '2XL', '3XL', '4XL', '5XL',
];

export const isSizeAxis = (name: string) =>
  /^(tallas?|talles?|size|sizes)$/.test(name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));

export const sizeKey = (value: string) =>
  value
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/(\d)\.0\b/g, '$1')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ');

function formatSizeToken(raw: string): string {
  const cleaned = raw
    .replace(STRIP_PARENS_UNIT, ' ')
    .trim()
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/(\d)\.0\b/g, '$1')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ');
  if (!cleaned) return '';
  const key = sizeKey(cleaned);
  if (key === 'ESTANDAR') return 'ESTÁNDAR';
  if (key === 'UNICA' || key === 'ONE SIZE' || key === 'TU' || key === 'OS') return 'ÚNICA';
  return cleaned.toUpperCase();
}

function isRecognizedSize(token: string): boolean {
  return PURE_NUM.test(token) || PURE_SYSTEM_NUM.test(token) || PURE_LETTER.test(token) || PURE_SPECIAL.test(token);
}

function splitSizeParts(raw: string): string[] {
  return raw
    .replace(STRIP_PARENS_UNIT, ' ')
    .split(/\s*\/\s*|,\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function extractTaggedSizes(text: string): string[] {
  const out: string[] = [];
  for (const match of text.matchAll(TAGGED_SIZE_RE)) {
    const captured = match[1];
    if (!captured) continue;
    for (const part of splitSizeParts(captured)) {
      const formatted = formatSizeToken(part);
      if (formatted) out.push(formatted);
    }
  }
  return out;
}

function extractFieldSizes(raw: string, allowCustomFallback: boolean): string[] {
  if (!raw.trim()) return [];
  const tagged = extractTaggedSizes(raw);
  if (tagged.length > 0) return tagged;
  const parts = splitSizeParts(raw);
  const recognized = parts.filter(isRecognizedSize).map(formatSizeToken).filter(Boolean);
  if (recognized.length > 0) return recognized;
  if (!allowCustomFallback) return [];
  return splitOptions(raw).map(formatSizeToken).filter(Boolean);
}

function dedupeSizes(rawSizes: string[]): string[] {
  const byKey = new Map<string, string>();
  for (const s of rawSizes) {
    const key = sizeKey(s);
    if (key && !byKey.has(key)) byKey.set(key, s);
  }
  return [...byKey.values()];
}

/** Extracts normalized available sizes from variants, attributes, size field, badge, and title. */
export function productSizes(p: Product, configuredAxes: string[] = []): string[] {
  const variants = variantsOf(p);
  const variantHasSizeAxis = variants.some((v) => Boolean(variantOptions(v, configuredAxes)['talla']?.trim()));
  if (variantHasSizeAxis) {
    const fromVariants = variants
      .filter((v) => variantAvailable(v) > 0)
      .flatMap((v) => extractFieldSizes(variantOptions(v, configuredAxes)['talla'] ?? '', true));
    return dedupeSizes(fromVariants);
  }

  const found: string[] = [];
  for (const [key, value] of Object.entries(p.attributes ?? {})) {
    if (isSizeAxis(key) && value) found.push(...extractFieldSizes(value, true));
  }
  if (p.size) found.push(...extractFieldSizes(p.size, false));
  if (p.condition) found.push(...extractFieldSizes(p.condition, false));
  if (p.brand) found.push(...extractTaggedSizes(p.brand));
  if (p.model) found.push(...extractTaggedSizes(p.model));
  return dedupeSizes(found);
}

type SizeSortKey = { group: number; primary: number; secondary: number; text: string };

function sortKey(size: string): SizeSortKey {
  const key = sizeKey(size);
  const numMatch = key.match(/^(\d{1,2}(?:\.\d)?)(?:-(\d{1,2}(?:\.\d)?))?$/);
  if (numMatch?.[1]) {
    const primary = Number(numMatch[1]);
    const secondary = numMatch[2] ? Number(numMatch[2]) : primary;
    return { group: 0, primary, secondary, text: key };
  }
  const sysMatch = key.match(/^(EU|US|UK|CL)\s*(\d{1,2}(?:\.\d)?)$/);
  if (sysMatch?.[1] && sysMatch[2]) {
    return { group: 1, primary: Number(sysMatch[2]), secondary: 0, text: sysMatch[1] };
  }
  const letterIdx = LETTER_ORDER.indexOf(key);
  if (letterIdx >= 0) {
    return { group: 2, primary: letterIdx, secondary: 0, text: key };
  }
  return { group: 3, primary: 0, secondary: 0, text: key };
}

export function compareSizes(a: string, b: string): number {
  const ka = sortKey(a);
  const kb = sortKey(b);
  if (ka.group !== kb.group) return ka.group - kb.group;
  if (ka.group === 1 && ka.text !== kb.text) return ka.text.localeCompare(kb.text, 'es');
  if (ka.primary !== kb.primary) return ka.primary - kb.primary;
  if (ka.secondary !== kb.secondary) return ka.secondary - kb.secondary;
  return a.localeCompare(b, 'es', { numeric: true });
}

export function availableSizes(list: Product[], configuredAxes: string[] = []): string[] {
  return dedupeSizes(list.flatMap((p) => productSizes(p, configuredAxes))).sort(compareSizes);
}