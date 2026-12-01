import { Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ArrowRight, Search, Store } from 'lucide-react';
import { storeDirectoryQuery } from '@/lib/store.queries';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AccountLink } from '@/components/store/AccountLink';

export function StoreDirectory() {
  const { data: stores } = useSuspenseQuery(storeDirectoryQuery);
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const shown = stores.filter(s => s.name.toLowerCase().includes(term));

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:py-20">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Directorio</p>
          <h1 className="mt-2 break-words font-display text-3xl uppercase md:text-4xl">Tiendas disponibles</h1>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
          <div className="relative min-w-0 flex-1 md:w-72 md:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar tienda…" aria-label="Buscar tienda" className="pl-9 text-base" />
          </div>
          <AccountLink showLabel />
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">No encontramos tiendas con ese nombre.</p>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(s => (
            <Card key={s.id} className="min-w-0 transition-colors hover:border-primary">
              <CardContent className="flex flex-col gap-5 p-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-muted">
                  <Store className="h-6 w-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <h2 className="break-words font-display text-xl uppercase">{s.name}</h2>
                  <p className="mt-1 break-all text-sm text-muted-foreground">/tienda/{s.slug}</p>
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
