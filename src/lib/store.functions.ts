import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { tenantDesign } from './design';
import { mergeCatalog } from './catalog';
import type { Database } from '@/integrations/supabase/types';
import { products as legacySampleProducts, type Product } from './products';
import { demoStore } from './demo-store';
import { masterContactSchema, masterAccessSchema } from './master.schemas';
import { PUBLISHED_STOREFRONT_ORIGIN } from './store-address';
import { samplePaths } from './services';
import { isCurrency, type CurrencyCode } from './currency';

export type DirectoryStore = {
  id: string;
  slug: string;
  name: string;
  store_type: string;
  logo: string | null;
  /** Respaldo cuando no hay logo: portada, primer producto o foto de un profesional. */
  coverImage: string | null;
  productCount: number;
  socials: { instagram: string; tiktok: string; facebook: string };
};

export type FeaturedProduct = {
  id: string;
  storeId: string;
  storeSlug: string;
  storeName: string;
  storeType: string;
  brand: string;
  model: string;
  price: number;
  condition: string;
  stock: number;
  image: string;
  currency: CurrencyCode;
};

export type DirectoryData = {
  stores: DirectoryStore[];
  featuredProducts: FeaturedProduct[];
  demoProduct: FeaturedProduct | null;
  totalProducts: number;
};

export const getStoreDirectory = createServerFn({ method: 'GET' })
  .handler(async (): Promise<DirectoryData> => {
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
    const storeRows = rows ?? [];
    if (storeRows.length === 0) return { stores: [], featuredProducts: [], demoProduct: null, totalProducts: 0 };

    const storeIds = storeRows.map(s => s.id);
    const { data: productRows } = await client
      .from('store_products')
      .select('id,store_id,brand,model,price,image,condition,stock,status')
      .in('store_id', storeIds)
      .eq('deleted', false)
      .gt('stock', 0);

    const visibleProducts = (productRows ?? []).filter(p => p.status !== 'vendido');
    const byStore = new Map<string, typeof visibleProducts>();
    for (const product of visibleProducts) {
      const list = byStore.get(product.store_id) ?? [];
      list.push(product);
      byStore.set(product.store_id, list);
    }

    const roundRobin: { store: (typeof storeRows)[number]; product: (typeof visibleProducts)[number] }[] = [];
    const maxDepth = Math.max(0, ...storeRows.map(s => byStore.get(s.id)?.length ?? 0));
    for (let i = 0; i < maxDepth && roundRobin.length < 4; i++) {
      for (const s of storeRows) {
        const item = byStore.get(s.id)?.[i];
        if (item && roundRobin.length < 4) roundRobin.push({ store: s, product: item });
      }
    }

    const demoStoreRow = storeRows.find(s => s.slug === demoStore.slug) ?? storeRows[0];
    const demoRawProduct = demoStoreRow ? byStore.get(demoStoreRow.id)?.[0] : undefined;

    const rawPaths = [
      ...storeRows.flatMap(s => [s.logo_path, s.hero_path, s.portfolio_path]),
      ...storeRows.map(s => byStore.get(s.id)?.[0]?.image ?? ''),
      ...roundRobin.map(r => r.product.image),
      demoRawProduct?.image ?? '',
    ];
    const signable = [...new Set(rawPaths.filter(p => typeof p === 'string' && p.length > 0 && !p.startsWith('/') && !p.startsWith('http')))];
    const signed = signable.length ? await client.storage.from('store-images').createSignedUrls(signable, 3600) : { data: [], error: null };
    const publicBase = import.meta.env['VITE_SUPABASE_URL'] ?? url;
    const imageMap = new Map(
      (signed.error ? [] : (signed.data ?? [])).flatMap(s => (s.signedUrl ? [[s.path, s.signedUrl.replace(url, publicBase)] as const] : [])),
    );

    const resolveProductImage = (raw: string, productId: string, slug: string): string => {
      if (raw) return imageMap.get(raw) ?? (raw.startsWith('/') || raw.startsWith('http') ? raw : '');
      if (slug === demoStore.slug) return legacySampleProducts.find(p => p.id === productId)?.image ?? '';
      return '';
    };

    const stores: DirectoryStore[] = storeRows.map(s => {
      const list = byStore.get(s.id) ?? [];
      const first = list[0];
      const cover = imageMap.get(s.hero_path) || (first ? resolveProductImage(first.image, first.id, s.slug) : '') || imageMap.get(s.portfolio_path) || '';
      return {
        id: s.id,
        slug: s.slug,
        name: s.name,
        store_type: s.store_type,
        logo: (s.logo_path ? imageMap.get(s.logo_path) : null) ?? null,
        coverImage: cover || null,
        productCount: list.length,
        socials: { instagram: s.instagram, tiktok: s.tiktok, facebook: s.facebook },
      };
    });

    const toFeatured = (store: (typeof storeRows)[number], product: (typeof visibleProducts)[number]): FeaturedProduct => ({
      id: product.id,
      storeId: store.id,
      storeSlug: store.slug,
      storeName: store.name,
      storeType: store.store_type,
      brand: product.brand,
      model: product.model,
      price: product.price,
      condition: product.condition,
      stock: product.stock,
      currency: isCurrency(store.currency) ? store.currency : 'CLP',
      image: resolveProductImage(product.image, product.id, store.slug),
    });

    const featuredProducts = roundRobin.map(r => toFeatured(r.store, r.product));
    const demoProduct = demoStoreRow && demoRawProduct ? toFeatured(demoStoreRow, demoRawProduct) : featuredProducts[0] ?? null;

    return { stores, featuredProducts, demoProduct, totalProducts: visibleProducts.length };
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
    const [rows, categories, professionals, slots] = await Promise.all([
      client.from('store_products').select('*').eq('store_id', store.id),
      client.from('store_categories').select('id,label').eq('store_id', store.id).order('label'),
      store.store_type === 'servicio' ? client.from('store_professionals').select('*').eq('store_id', store.id).eq('active', true).order('created_at').limit(200) : Promise.resolve({ data: [], error: null }),
      store.store_type === 'servicio' ? client.rpc('get_service_availability', { target: store.id }) : Promise.resolve({ data: [], error: null }),
    ]);
    if (rows.error || categories.error || professionals.error || slots.error) throw new Error('No se pudo cargar la tienda.');
    const design = tenantDesign(store.design, store.name, store.legacy_samples);
    const paths = [...new Set([design.heroImage, store.logo_path, ...(professionals.data ?? []).flatMap(p => [p.photo, ...samplePaths(p.samples)]), ...(rows.data ?? []).flatMap(p => [p.image, ...(Array.isArray(p.images) ? p.images as string[] : [])])].filter(p => typeof p === 'string' && p && !p.startsWith('/')))];
    const signed = paths.length ? await client.storage.from('store-images').createSignedUrls(paths, 3600) : { data: [], error: null };
    if (signed.error) throw new Error('No se pudieron cargar las fotos.');
    const images = new Map((signed.data ?? []).flatMap(s => s.signedUrl ? [[s.path, s.signedUrl.replace(url, import.meta.env['VITE_SUPABASE_URL'])] as const] : []));
    return {
      store: { id: store.id, slug: store.slug, name: store.name, whatsapp: store.whatsapp, address: store.address, legacy_samples: store.legacy_samples, store_type: store.store_type, modules: store.modules, product_fields: Array.isArray(store.product_fields) ? store.product_fields as string[] : [] },
      products: mergeCatalog((rows.data ?? []).map(p => ({ ...p, variants: (Array.isArray(p.variants) ? p.variants : []) as unknown as NonNullable<Product['variants']>, attributes: (p.attributes ?? {}) as Record<string, string>, image: images.get(p.image) ?? p.image, images: (Array.isArray(p.images) ? p.images as string[] : []).flatMap(i => images.get(i) ? [images.get(i) as string] : []) })), store.legacy_samples),
      categories: [{ id: 'todo', label: 'Todo' }, ...(categories.data ?? [])],
      design: { ...design, heroImage: images.get(design.heroImage) ?? '' },
      logo: images.get(store.logo_path) ?? null,
      professionals: professionals.data ?? [],
      serviceSlots: slots.data ?? [],
      serviceImages: Object.fromEntries(images),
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
    const [store, products, categories, sales, orders, modules, professionals, slots, appointments] = await Promise.all([
      context.supabase.from('stores').select('*').eq('id', data.storeId).single(),
      context.supabase.from('store_products').select('*').eq('store_id', data.storeId).eq('deleted', false),
      context.supabase.from('store_categories').select('*').eq('store_id', data.storeId).order('label'),
      context.supabase.from('store_sales').select('*').eq('store_id', data.storeId).order('sold_at', { ascending: false }),
      context.supabase.from('store_orders').select('*').eq('store_id', data.storeId).order('number', { ascending: false }).limit(500),
      context.supabase.from('platform_modules').select('id,label').order('sort'),
      context.supabase.from('store_professionals').select('*').eq('store_id', data.storeId).order('created_at').limit(200),
      context.supabase.from('store_service_slots').select('*').eq('store_id', data.storeId).order('starts_at').limit(1000),
      context.supabase.from('store_appointments').select('*').eq('store_id', data.storeId).order('starts_at', { ascending: false }).limit(500),
    ]);
    if (store.error || products.error || categories.error || sales.error || orders.error || modules.error || professionals.error || slots.error || appointments.error) throw new Error('No se pudo cargar tu tienda.');
    const paths = [...new Set((professionals.data ?? []).flatMap(p => [p.photo, ...samplePaths(p.samples)]).filter(Boolean))];
    const signed = paths.length ? await context.supabase.storage.from('store-images').createSignedUrls(paths, 3600) : { data: [], error: null };
    const serviceImages = Object.fromEntries((signed.data ?? []).flatMap(p => p.signedUrl ? [[p.path, p.signedUrl.replace(process.env['SUPABASE_URL'] ?? '', import.meta.env['VITE_SUPABASE_URL'])]] : []));
    return { store: store.data, products: products.data ?? [], categories: categories.data ?? [], sales: sales.data ?? [], orders: orders.data ?? [], modules: modules.data ?? [], professionals: professionals.data ?? [], serviceSlots: slots.data ?? [], appointments: appointments.data ?? [], serviceImages };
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
    const siteUrl = PUBLISHED_STOREFRONT_ORIGIN;
    const result = await context.supabase.auth.resetPasswordForEmail(assignment.data.email, { redirectTo: `${siteUrl}/reset-password` });
    if (result.error) throw new Error('No se pudo enviar el enlace. Inténtalo más tarde.');
    return { ok: true };
  });
