import { describe, expect, it } from 'vitest';
import { cleanSocials, socialUrl, whatsappUrl } from '@/lib/social-links';
import { readDesign } from '@/lib/design';

describe('social links', () => {
  it('turns users, @users and full URLs into the canonical profile link', () => {
    expect(socialUrl('instagram', '@luisjo.art')).toBe('https://instagram.com/luisjo.art');
    expect(socialUrl('instagram', 'usuario')).toBe('https://instagram.com/usuario');
    expect(socialUrl('instagram', 'https://www.instagram.com/usuario/?hl=es')).toBe('https://instagram.com/usuario');
    expect(socialUrl('instagram', 'instagram.com/usuario')).toBe('https://instagram.com/usuario');
    expect(socialUrl('tiktok', 'usuario')).toBe('https://tiktok.com/@usuario');
    expect(socialUrl('tiktok', 'https://www.tiktok.com/@usuario?lang=es')).toBe('https://tiktok.com/@usuario');
    expect(socialUrl('facebook', 'mi.tienda')).toBe('https://facebook.com/mi.tienda');
    expect(socialUrl('facebook', 'https://m.facebook.com/profile.php?id=1000123')).toBe('https://facebook.com/profile.php?id=1000123');
  });
  it('hides empty, foreign or unsafe values', () => {
    for (const bad of ['', '   ', 'mi tienda', 'javascript:alert(1)', 'https://evil.com/usuario', 'https://instagram.com.evil.com/usuario', 'https://instagram.com/', null, 5])
      expect(socialUrl('instagram', bad)).toBe('');
    expect(socialUrl('tiktok', 'https://tiktok.com/discover')).toBe('');
  });
  it('builds a WhatsApp link only from a valid number', () => {
    expect(whatsappUrl('+56 9 7867 8796')).toBe('https://wa.me/56978678796');
    expect(whatsappUrl('123')).toBe('');
    expect(whatsappUrl(undefined)).toBe('');
  });
  it('normalizes on save and names the network that is wrong', () => {
    expect(cleanSocials({ instagram: ' @Tienda ', tiktok: '' })).toEqual({ instagram: 'https://instagram.com/Tienda', tiktok: '' });
    expect(() => cleanSocials({ instagram: 'no es un usuario' })).toThrow('Instagram');
  });
  it('keeps stores saved before social networks existed working', () => {
    const design = readDesign({ storeName: 'Antigua' });
    expect([design.instagram, design.tiktok, design.facebook]).toEqual(['', '', '']);
  });
});
