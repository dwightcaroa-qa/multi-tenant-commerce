import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { tenantDesign } from './design';
import { mergeCatalog } from './catalog';
import type { Database } from '@/integrations/supabase/types';

export const getCatalog = createServerFn({ method: 'GET' })
  .inputValidator((input: { slug?: string } = {}) => z.object({ slug: z.string().max(80).default('segundo-paso') }).parse(input))
  .handler(async ({ data }) => {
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
    const { data: store, error } = await client.from('stores').select('*').eq('slug', data.slug).maybeSingle();
    if (error || !store) throw new Error('Tienda no disponible.');
    const [rows, categories] = await Promise.all([
      client.from('store_products').select('*').eq('store_id', store.id),
      client.from('store_categories').select('id,label').eq('store_id', store.id).order('label'),
    ]);
    if (rows.error || categories.error) throw new Error('No se pudo cargar la tienda.');
    const design = tenantDesign(store.design, store.name, store.legacy_samples);
    const paths = [...new Set([design.heroImage, store.logo_path, ...(rows.data ?? []).map(p => p.image)].filter(p => p && !p.startsWith('/')))];
    const signed = paths.length ? await client.storage.from('store-images').createSignedUrls(paths, 3600) : { data: [], error: null };
    if (signed.error) throw new Error('No se pudieron cargar las fotos.');
    const images = new Map((signed.data ?? []).flatMap(s => s.signedUrl ? [[s.path, s.signedUrl.replace(url, import.meta.env['VITE_SUPABASE_URL'])] as const] : []));
    return {
      store: { id: store.id, slug: store.slug, name: store.name, whatsapp: store.whatsapp, legacy_samples: store.legacy_samples },
      products: mergeCatalog((rows.data ?? []).map(p => ({ ...p, image: images.get(p.image) ?? p.image })), store.legacy_samples),
      categories: [{ id: 'todo', label: 'Todo' }, ...(categories.data ?? [])],
      design: { ...design, heroImage: images.get(design.heroImage) ?? '' },
      logo: images.get(store.logo_path) ?? null,
    };
  });

export const getAccount = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [master, profile, memberships] = await Promise.all([
    context.supabase.rpc('is_master'),
    context.supabase.from('profiles').select('*').eq('id', context.userId).single(),
    context.supabase.from('store_memberships').select('store_id,stores(id,name,slug)').eq('user_id', context.userId),
  ]);
  if (master.error || profile.error || memberships.error) throw new Error('No se pudo cargar tu perfil.');
  const stores = (memberships.data ?? []).flatMap(m => m.stores ? [m.stores] : []);
  return { isAdmin: stores.length > 0, isMaster: Boolean(master.data), profile: profile.data, stores };
});

export const getAdminStore = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator((input: { storeId: string }) => z.object({ storeId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const permission = await context.supabase.rpc('manages_store', { target: data.storeId });
    if (permission.error || !permission.data) throw new Error('No tienes acceso a esta tienda.');
    const [store, products, categories, sales] = await Promise.all([
      context.supabase.from('stores').select('*').eq('id', data.storeId).single(),
      context.supabase.from('store_products').select('*').eq('store_id', data.storeId).eq('deleted', false),
      context.supabase.from('store_categories').select('*').eq('store_id', data.storeId).order('label'),
      context.supabase.from('store_sales').select('*').eq('store_id', data.storeId).order('sold_at', { ascending: false }),
    ]);
    if (store.error || products.error || categories.error || sales.error) throw new Error('No se pudo cargar tu tienda.');
    return { store: store.data, products: products.data ?? [], categories: categories.data ?? [], sales: sales.data ?? [] };
  });

export const getMasterStores = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const permission = await context.supabase.rpc('is_master');
  if (permission.error || !permission.data) throw new Error('Acceso restringido.');
  const [stores, assignments] = await Promise.all([
    context.supabase.from('stores').select('id,name,slug,created_at').order('created_at', { ascending: false }),
    context.supabase.from('store_admin_assignments').select('store_id,email'),
  ]);
  if (stores.error || assignments.error) throw new Error('No se pudieron cargar las tiendas.');
  return { stores: stores.data ?? [], assignments: assignments.data ?? [] };
});
