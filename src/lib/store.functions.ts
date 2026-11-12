import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { readDesign } from './design';
import type { Database } from '@/integrations/supabase/types';

export const getCatalog = createServerFn({ method: 'GET' }).handler(async () => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const url = process.env['SUPABASE_URL'];
  if (!key || !url) throw new Error('No se pudo conectar con la tienda.');
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  const [catalog, settings] = await Promise.all([
    client.from('product_overrides').select('*'), client.from('store_settings').select('logo_url, design').maybeSingle(),
  ]);
  if (catalog.error || settings.error) throw new Error('No se pudo cargar la tienda.');
  const design = readDesign(settings.data?.design);
  const paths = [design.heroImage, ...(catalog.data ?? []).map(p => p.image), settings.data?.logo_url].filter((p): p is string => Boolean(p) && !p?.startsWith('/'));
  const { data: signed, error } = paths.length ? await client.storage.from('store-images').createSignedUrls(paths, 3600) : { data: [], error: null };
  if (error) throw new Error('No se pudieron cargar las fotos.');
  const images = new Map((signed ?? []).flatMap(s => s.signedUrl ? [[s.path, s.signedUrl.replace(url, import.meta.env['VITE_SUPABASE_URL'])] as const] : []));
  return {
    products: (catalog.data ?? []).map(p => ({ ...p, image: images.get(p.image) ?? p.image })),
    design: { ...design, heroImage: images.get(design.heroImage) ?? '' },
    logo: images.get(settings.data?.logo_url ?? '') ?? null,
  };
});

export const getAccount = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [role, profile] = await Promise.all([
    context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' }),
    context.supabase.from('profiles').select('*').eq('id', context.userId).single(),
  ]);
  if (role.error || profile.error) throw new Error('No se pudo cargar tu perfil.');
  return { isAdmin: Boolean(role.data), profile: profile.data };
});