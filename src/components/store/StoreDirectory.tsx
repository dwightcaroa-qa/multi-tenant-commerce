import { Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Package, Search, Store } from 'lucide-react';
import { storeDirectoryQuery } from '@/lib/store.queries';
import { storeTypeLabel } from '@/lib/modules';
import { Input } from '@/components/ui/input';
import { AccountLink } from '@/components/store/AccountLink';

export function StoreDirectory({ embedded = false }: { embedded?: boolean }) {
  const { data } = useSuspenseQuery(storeDirectoryQuery);
  const { stores } = data;
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const shown = stores.filter(
    s =>
      s.name.toLowerCase().includes(term) ||
      s.slug.toLowerCase().includes(term) ||
      storeTypeLabel(s.store_type).toLowerCase().includes(term),
  );
  const Heading = embedded ? 'h2' : 'h1';
  const gridCols = shown.length >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section id="directorio" className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${embedded ? 'py-14' : 'py-10 md:py-14'}`}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            {embedded ? 'Ecosistema Shopeeclik' : 'Directorio oficial'}
          </p>
          <Heading className="mt-1 break-words font-brand text-3xl font-extrabold tracking-tight text-brand-indigo md:text-4xl">
            Tiendas disponibles
          </Heading>
          <p className="mt-1.5 max-w-md text-base text-muted-foreground">
            Comercios vendiendo en vivo ahora mismo con su catálogo independiente y pedidos por WhatsApp.
          </p>
        </div>

        <div className="flex w-full shrink-0 flex-wrap items-center gap-2.5 lg:w-auto lg:flex-nowrap">
          <div className="relative min-w-0 flex-1 sm:w-52 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Buscar tienda..."
              aria-label="Buscar tienda"
              className="h-11 rounded-xl border-border/70 bg-card pl-9 text-sm shadow-xs"
            />
          </div>
          <AccountLink showLabel className="h-11 rounded-xl border-border/70 bg-card font-semibold shadow-xs" />
          {embedded && (
            <Link
              to="/directorio"
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand-surface-high px-4 text-sm font-bold text-brand-700 transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <span>Directorio completo</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-border/60 bg-card p-10 text-center shadow-xs">
          <p className="text-base font-semibold text-foreground">No encontramos tiendas con ese nombre.</p>
          <p className="mt-1 text-sm text-muted-foreground">Prueba con otro término o limpia el buscador para ver todas las tiendas activas.</p>
        </div>
      ) : (
        <div className={`mt-8 grid grid-cols-1 gap-5 ${gridCols}`}>
          {shown.map(s => (
            <article
              key={s.id}
              className="group flex min-w-0 flex-col justify-between rounded-2xl border border-border/50 bg-card p-4 shadow-xs transition-all hover:shadow-lg hover:shadow-primary/15"
            >
              <div>
                <Link
                  to="/tienda/$slug"
                  params={{ slug: s.slug }}
                  className="relative mb-3.5 block h-44 w-full overflow-hidden rounded-xl bg-brand-surface-low"
                >
                  {s.coverImage ? (
                    <img
                      src={s.coverImage}
                      alt={s.name}
                      loading="lazy"
                      className={`h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105 ${s.store_type === 'ropa_nueva' ? 'object-top' : 'object-center'}`}
                    />
                  ) : s.logo ? (
                    <div className="flex h-full w-full items-center justify-center p-6">
                      <img src={s.logo} alt={s.name} loading="lazy" className="max-h-full max-w-full object-contain" />
                    </div>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Store className="h-10 w-10 text-primary/60" />
                    </div>
                  )}

                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-card/95 px-2.5 py-0.5 text-[11px] font-bold text-brand-indigo shadow-xs backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-lime" />
                    Abierta ahora
                  </span>

                  {s.coverImage && s.logo && (
                    <span className="absolute bottom-2.5 right-2.5 flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-card p-1 shadow-sm">
                      <img src={s.logo} alt={`Logo de ${s.name}`} className="h-full w-full object-contain" />
                    </span>
                  )}
                </Link>

                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-muted-foreground">{storeTypeLabel(s.store_type)}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary">
                    <Package className="h-3.5 w-3.5" />
                    {s.productCount} {s.productCount === 1 ? 'producto' : 'productos'}
                  </span>
                </div>

                <h3 className="break-words text-lg font-bold text-foreground">{s.name}</h3>
                <p className="mt-0.5 mb-4 break-all font-mono text-xs text-muted-foreground">/tienda/{s.slug}</p>
              </div>

              <Link
                to="/tienda/$slug"
                params={{ slug: s.slug }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-surface-high px-4 py-2.5 text-sm font-bold text-brand-indigo transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <span>Visitar Tienda</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
