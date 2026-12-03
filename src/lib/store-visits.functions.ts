import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export const recordStoreVisit = createServerFn({ method: 'POST' })
  .inputValidator((input: { slug: string; token: string }) => z.object({ slug: z.string().min(1).max(80), token: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
    const url = process.env['SUPABASE_URL'];
    if (!key || !url) throw new Error('No se pudo registrar la visita.');
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
        headers.set('apikey', key);
        return fetch(input, { ...init, headers });
      } },
    });
    const { error } = await client.rpc('record_store_visit', { store_slug: data.slug, visit_token: data.token });
    if (error) throw new Error('No se pudo registrar la visita.');
    return { ok: true };
  });

export const getStoreVisitStats = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc('get_store_visit_stats');
    if (error) throw new Error('No se pudieron cargar las visitas.');
    return data ?? [];
  });