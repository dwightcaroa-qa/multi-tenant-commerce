import { createServerFn } from '@tanstack/react-start';
import { getRequest, getRequestHeader } from '@tanstack/react-start/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { tenantDesign } from './design';
import { mergeCatalog } from './catalog';
import type { Database } from '@/integrations/supabase/types';
import type { Product } from './products';
import { masterContactSchema, masterAccessSchema } from './master.schemas';

export const getStoreDirectory = createServerFn({ method: 'GET' })
  .handler(async () => {
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
    const url = process.env['SUPABASE_URL'];
    if (!key || !url) throw new Error('No se pudo conectar con las tiendas.');
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
        headers.set('apikey', key);
        return fetch(input, { ...init, headers });
      } },
    });
    const { data: rows, error } = await client.rpc('public_store_directory');
    if (error) throw new Error('No se pudieron cargar las tiendas.');
    return rows ?? [];
  });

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
    const { data: storeRows, error } = await client.rpc('get_public_store', { store_slug: data.slug });
    const store = storeRows?.[0];
    if (error || !store) throw new Error('Tienda no disponible.');
    const [rows, categories] = await Promise.all([
      client.from('store_products').select('*').eq('store_id', store.id),
      client.from('store_categories').select('id,label').eq('store_id', store.id).order('label'),
    ]);
    if (rows.error || categories.error) throw new Error('No se pudo cargar la tienda.');
    const design = tenantDesign(store.design, store.name, store.legacy_samples);
    const paths = [...new Set([design.heroImage, store.logo_path, ...(rows.data ?? []).flatMap(p => [p.image, ...(Array.isArray(p.images) ? p.images as string[] : [])])].filter(p => typeof p === 'string' && p && !p.startsWith('/')))];
    const signed = paths.length ? await client.storage.from('store-images').createSignedUrls(paths, 3600) : { data: [], error: null };
    if (signed.error) throw new Error('No se pudieron cargar las fotos.');
    const images = new Map((signed.data ?? []).flatMap(s => s.signedUrl ? [[s.path, s.signedUrl.replace(url, import.meta.env['VITE_SUPABASE_URL'])] as const] : []));
    return {
      store: { id: store.id, slug: store.slug, name: store.name, whatsapp: store.whatsapp, legacy_samples: store.legacy_samples, store_type: store.store_type, modules: store.modules, product_fields: Array.isArray(store.product_fields) ? store.product_fields as string[] : [] },
      products: mergeCatalog((rows.data ?? []).map(p => ({ ...p, variants: (Array.isArray(p.variants) ? p.variants : []) as unknown as NonNullable<Product['variants']>, attributes: (p.attributes ?? {}) as Record<string, string>, image: images.get(p.image) ?? p.image, images: (Array.isArray(p.images) ? p.images as string[] : []).flatMap(i => images.get(i) ? [images.get(i) as string] : []) })), store.legacy_samples),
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
  const managed = master.data ? await context.supabase.from('stores').select('id,name,slug') : null;
  if (managed?.error) throw new Error('No se pudieron cargar las tiendas.');
  const assigned = (memberships.data ?? []).flatMap(m => m.stores ? [m.stores] : []);
  const permissions = await Promise.all(assigned.map(async store => {
    const result = await context.supabase.rpc('manages_store', { target: store.id });
    if (result.error) throw new Error('No se pudo verificar tu acceso.');
    return result.data ? store : null;
  }));
  const stores = managed?.data ?? permissions.flatMap(store => store ? [store] : []);
  return { isAdmin: stores.length > 0, isMaster: Boolean(master.data), profile: profile.data, stores };
});

export const getAdminStore = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator((input: { storeId: string }) => z.object({ storeId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const permission = await context.supabase.rpc('manages_store', { target: data.storeId });
    if (permission.error || !permission.data) throw new Error('No tienes acceso a esta tienda.');
    const [store, products, categories, sales, orders, modules] = await Promise.all([
      context.supabase.from('stores').select('*').eq('id', data.storeId).single(),
      context.supabase.from('store_products').select('*').eq('store_id', data.storeId).eq('deleted', false),
      context.supabase.from('store_categories').select('*').eq('store_id', data.storeId).order('label'),
      context.supabase.from('store_sales').select('*').eq('store_id', data.storeId).order('sold_at', { ascending: false }),
      context.supabase.from('store_orders').select('*').eq('store_id', data.storeId).order('number', { ascending: false }).limit(500),
      context.supabase.from('platform_modules').select('id,label').order('sort'),
    ]);
    if (store.error || products.error || categories.error || sales.error || orders.error || modules.error) throw new Error('No se pudo cargar tu tienda.');
    return { store: store.data, products: products.data ?? [], categories: categories.data ?? [], sales: sales.data ?? [], orders: orders.data ?? [], modules: modules.data ?? [] };
  });

export const getMasterStores = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const permission = await context.supabase.rpc('is_master');
  if (permission.error || !permission.data) throw new Error('Acceso restringido.');
  const [stores, assignments, types, modules, ordersCount] = await Promise.all([
    context.supabase.from('stores').select('id,name,slug,address,created_at,whatsapp,admin_access_suspended,store_type,modules').order('created_at', { ascending: false }),
    context.supabase.from('store_admin_assignments').select('store_id,email'),
    context.supabase.from('store_types').select('id,label,modules').order('sort'),
    context.supabase.from('platform_modules').select('id,label,description').order('sort'),
    context.supabase.from('store_orders').select('id', { count: 'exact', head: true }),
  ]);
  if (stores.error || assignments.error || types.error || modules.error) throw new Error('No se pudieron cargar las tiendas.');
  return { stores: stores.data ?? [], assignments: assignments.data ?? [], types: types.data ?? [], modules: modules.data ?? [], totalOrders: ordersCount.count ?? 0 };
});

export const updateMasterContact = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(input => masterContactSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc('master_update_store_contact', { target: data.storeId, administrator_email: data.email, contact_phone: data.phone });
    if (error) throw new Error('No se pudo actualizar el contacto. Revisa tu acceso y los datos.');
    return { ok: true };
  });

export const setMasterAccess = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(input => masterAccessSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc('master_set_store_access', { target: data.storeId, suspended: data.suspended });
    if (error) throw new Error('No se pudo cambiar el acceso.');
    return { ok: true };
  });

export const sendMasterRecovery = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: { storeId: string }) => z.object({ storeId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const permission = await context.supabase.rpc('is_master');
    if (permission.error || !permission.data) throw new Error('Acceso restringido.');
    const assignment = await context.supabase.from('store_admin_assignments').select('email').eq('store_id', data.storeId).single();
    if (assignment.error || !assignment.data) throw new Error('La tienda no tiene un administrador asignado.');
    const fixedSite = (process.env['SITE_URL'] ?? 'https://clikshopp.lovable.app').replace(/\/+$/, '');
    const allowed = new Set([fixedSite, 'https://clikshopp.lovable.app']);
    const requested = getRequestHeader('origin') ?? new URL(getRequest().url).origin;
    const origin = allowed.has(requested) || /^https:\/\/[a-z0-9-]+\.lovable\.app$/.test(requested) && requested.endsWith('.lovable.app') && new URL(getRequest().url).origin === requested ? requested : fixedSite;
    const result = await context.supabase.auth.resetPasswordForEmail(assignment.data.email, { redirectTo: `${origin}/reset-password` });
    if (result.error) throw new Error('No se pudo enviar el enlace. Inténtalo más tarde.');
    return { ok: true };
  });
