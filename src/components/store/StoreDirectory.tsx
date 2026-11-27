import { Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ArrowRight, Search, Store } from 'lucide-react';
import { catalogQuery } from '@/lib/store.queries';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export function StoreDirectory() {
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const [q, setQ] = useState('');
  const stores = [{ id: catalog.store.id, slug: catalog.store.slug, name: catalog.store.name, logo: catalog.logo }];
  const term = q.trim().toLowerCase();
  const shown = stores.filter(s => s.name.toLowerCase().includes(term));

  return (
    <section id="tiendas" className="mx-auto max-w-6xl px-4 py-16 md:py-20">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Directorio</p>
          <h2 className="mt-2 break-words font-display text-3xl uppercase md:text-4xl">Tiendas disponibles</h2>
        </div>
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar tienda…" aria-label="Buscar tienda" className="pl-9 text-base" />
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">No encontramos tiendas con ese nombre.</p>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(s => (
            <Card key={s.id} className="min-w-0 transition-colors hover:border-primary">
              <CardContent className="flex flex-col gap-5 p-6">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-muted">
                  {s.logo ? <img src={s.logo} alt="" className="h-full w-full object-contain" /> : <Store className="h-6 w-6 text-primary" />}
                </div>
                <div className="min-w-0">
                  <h3 className="break-words font-display text-xl uppercase">{s.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Catálogo y pedidos por WhatsApp</p>
                </div>
                <Link to="/tienda/$slug" params={{ slug: s.slug }} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                  Ver tienda <ArrowRight className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
