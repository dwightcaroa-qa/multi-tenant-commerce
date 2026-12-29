export const socialNetworks = ['instagram', 'tiktok', 'facebook'] as const;
export type SocialNetwork = (typeof socialNetworks)[number];
export const socialLabels: Record<SocialNetwork, string> = { instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook' };
export const socialPlaceholders: Record<SocialNetwork, string> = { instagram: '@mitienda o enlace de Instagram', tiktok: '@mitienda o enlace de TikTok', facebook: 'mitienda o enlace de Facebook' };

const hosts: Record<SocialNetwork, string[]> = { instagram: ['instagram.com', 'instagr.am'], tiktok: ['tiktok.com'], facebook: ['facebook.com', 'fb.com'] };
const handles: Record<SocialNetwork, RegExp> = { instagram: /^[A-Za-z0-9._]{1,30}$/, tiktok: /^[A-Za-z0-9._]{2,24}$/, facebook: /^[A-Za-z0-9.-]{1,50}$/ };
const reserved = new Set(['p', 'reel', 'reels', 'explore', 'stories', 'accounts', 'tv', 'instagram.com', 'tiktok.com', 'facebook.com', 'fb.com']);
const profile = (network: SocialNetwork, handle: string) =>
  !handles[network].test(handle) || reserved.has(handle.toLowerCase()) ? '' : network === 'tiktok' ? `https://tiktok.com/@${handle}` : `https://${network}.com/${handle}`;

/** Canonical profile link from a full URL, an "@user" or a plain user; '' when empty or not a valid profile of that network. */
export function socialUrl(network: SocialNetwork, raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const text = raw.trim();
  if (!text || text.length > 200 || /\s/.test(text)) return '';
  if (!/^https?:\/\//i.test(text) && !text.includes('/')) return profile(network, text.replace(/^@+/, ''));
  let url: URL;
  try { url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`); } catch { return ''; }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
  const host = url.hostname.toLowerCase().replace(/^(www|m|web)\./, '');
  if (!hosts[network].includes(host)) return '';
  const segments = url.pathname.split('/').filter(Boolean);
  const first = segments[0] ?? '';
  if (network === 'tiktok') return first.startsWith('@') ? profile(network, first.slice(1)) : '';
  if (network === 'instagram') return profile(network, first.replace(/^@+/, ''));
  const id = url.searchParams.get('id') ?? '';
  if (first === 'profile.php') return /^[0-9]{1,30}$/.test(id) ? `https://facebook.com/profile.php?id=${id}` : '';
  const path = segments.slice(0, 3);
  return path.length && path.every(s => /^[A-Za-z0-9._%-]{1,100}$/.test(s)) ? `https://facebook.com/${path.join('/')}` : '';
}

/** wa.me link for a number with country code; '' when it is not a valid number. */
export function whatsappUrl(raw: unknown): string {
  const digits = typeof raw === 'string' ? raw.replace(/[\s()+-]/g, '') : '';
  return /^[0-9]{8,15}$/.test(digits) ? `https://wa.me/${digits}` : '';
}

/** Normalizes what the administrator typed; throws naming the network whose value is not a valid profile. */
export function cleanSocials<K extends SocialNetwork>(values: Record<K, string>): Record<K, string> {
  const out = {} as Record<K, string>;
  for (const key of Object.keys(values) as K[]) {
    const url = socialUrl(key, values[key]);
    if (values[key].trim() && !url) throw new Error(`Revisa el ${socialLabels[key]}: escribe el usuario (por ejemplo @mitienda) o el enlace del perfil.`);
    out[key] = url;
  }
  return out;
}
