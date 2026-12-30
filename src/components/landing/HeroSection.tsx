import { Link } from '@tanstack/react-router';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  MessageCircle,
  PlayCircle,
  Rocket,
  Store,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { demoStore } from '@/lib/demo-store';
import { storeTypeLabel } from '@/lib/modules';
import { defaultMoney, formatMoney } from '@/lib/currency';
import type { DirectoryStore, FeaturedProduct } from '@/lib/store.functions';

type HeroProps = {
  stores: DirectoryStore[];
  demoProduct: FeaturedProduct | null;
};

export function HeroSection({ stores, demoProduct }: HeroProps) {
  const activeDemoStore = stores.find(s => s.slug === demoStore.slug) ?? stores[0];
  const showcaseSlug = demoProduct?.storeSlug ?? activeDemoStore?.slug ?? demoStore.slug;
  const showcaseName = demoProduct?.storeName ?? activeDemoStore?.name ?? demoStore.name;
  const showcaseType = storeTypeLabel(demoProduct?.storeType ?? activeDemoStore?.store_type);
  const showcaseLogo = activeDemoStore?.logo ?? null;

  return (
    <div className="relative w-full overflow-hidden">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[340px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-b from-primary/15 via-brand-indigo-accent/10 to-transparent blur-3xl" />

      <section className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="z-10 flex flex-col gap-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card px-3.5 py-1 text-xs font-bold text-primary shadow-xs">
                <span className="h-2 w-2 rounded-full bg-brand-lime motion-safe:animate-pulse" />
                {stores.length > 0 ? `${stores.length} tiendas activas hoy en Shopeeclik` : 'Plataforma activa de tiendas online'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-surface-high px-3.5 py-1 text-xs font-bold text-brand-indigo">
                <Zap className="h-3.5 w-3.5 text-brand-amber" />
                Sin comisiones por venta • 100% tuyo
              </span>
            </div>

            <h1 className="font-brand text-4xl font-extrabold leading-[1.12] tracking-tight text-brand-indigo sm:text-5xl">
              Tu tienda online y ventas por <span className="text-primary">WhatsApp</span> en 5 minutos
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Convierte visitas de Instagram y TikTok en pedidos listos para despachar con un solo clik. Sin intermediarios ni cobros sorpresa.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/auth"
                search={{ redirect: '/admin' }}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-[15px] font-bold text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:-translate-y-0.5 hover:opacity-95"
              >
                <Rocket className="h-5 w-5" />
                <span>Crear Mi Tienda</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/tienda/$slug"
                params={{ slug: showcaseSlug }}
                className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-card px-5 py-3.5 text-[15px] font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
              >
                <PlayCircle className="h-5 w-5 text-primary" />
                <span>Ver Tienda Demo en Vivo</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm font-semibold text-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Catálogo ilimitado
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Cobros directos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Cero código
              </span>
            </div>

            {stores.length > 0 && (
              <div className="flex items-center gap-3 pt-1">
                <div className="flex -space-x-2 overflow-hidden">
                  {stores.slice(0, 3).map(s => (
                    <div
                      key={s.id}
                      className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-brand-surface-high text-xs font-bold text-brand-indigo ring-2 ring-background"
                    >
                      {s.logo ? (
                        <img src={s.logo} alt={s.name} className="h-full w-full object-cover" />
                      ) : (
                        s.name.slice(0, 1).toUpperCase()
                      )}
                    </div>
                  ))}
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground ring-2 ring-background">
                    +{stores.length}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Marcas activas vendiendo con su enlace independiente en Shopeeclik
                </p>
              </div>
            )}
          </div>

          <div className="relative lg:col-span-5" id="demo-preview">
            <div className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-primary/20 to-brand-lime/20 blur-2xl" />
            <div className="relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border/60 bg-card p-4 shadow-xl shadow-brand-indigo/10">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-brand-surface-low px-3.5 py-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-destructive" />
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-amber" />
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-lime" />
                  <span className="ml-1 truncate font-mono text-[11px] font-semibold text-muted-foreground">
                    shopeeclik.lovable.app/tienda/{showcaseSlug}
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-lime-soft px-2 py-0.5 text-[11px] font-bold text-brand-lime-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-lime motion-safe:animate-pulse" />
                  EN VIVO
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                    {showcaseLogo ? (
                      <img src={showcaseLogo} alt={showcaseName} className="h-full w-full object-cover" />
                    ) : (
                      <Store className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <h2 className="truncate text-base font-bold text-foreground">{showcaseName}</h2>
                      <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{showcaseType}</p>
                  </div>
                </div>
                <Link
                  to="/tienda/$slug"
                  params={{ slug: showcaseSlug }}
                  className="inline-flex shrink-0 items-center gap-0.5 text-xs font-bold text-primary hover:underline"
                >
                  Abrir tienda
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {demoProduct && (
                <div className="flex items-center gap-3 rounded-xl border border-border/40 bg-background p-2.5">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {demoProduct.image ? (
                      <img
                        src={demoProduct.image}
                        alt={`${demoProduct.brand} ${demoProduct.model}`}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <Store className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-lime-400 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink-950">Destacado</span>
                        {demoProduct.condition && (
                          <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                            {demoProduct.condition}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-sm font-bold text-foreground">
                        {demoProduct.brand} {demoProduct.model}
                      </p>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-lg font-extrabold text-primary">{formatMoney(demoProduct.price, { ...defaultMoney, currency: demoProduct.currency })}</span>
                      <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        {demoProduct.stock} disp.
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1.5 rounded-xl border border-primary/15 bg-brand-surface-low p-3">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-bold text-primary">
                    <MessageCircle className="h-3.5 w-3.5" />
                    Mensaje autogenerado al WhatsApp del vendedor:
                  </span>
                  <span>En vivo</span>
                </div>
                <div className="rounded-lg border border-border/40 bg-card p-2.5 font-mono text-xs leading-relaxed text-foreground">
                  <span className="font-bold text-primary">Hola, hice el pedido #001</span>
                  <br />
                  • 1x <span className="font-bold">{demoProduct ? `${demoProduct.brand} ${demoProduct.model}` : 'Producto de prueba'}</span>{' '}
                  ({demoProduct ? formatMoney(demoProduct.price, { ...defaultMoney, currency: demoProduct.currency }) : '$49.990'})
                  <br />
                  Total: <span className="font-bold text-primary">{demoProduct ? formatMoney(demoProduct.price, { ...defaultMoney, currency: demoProduct.currency }) : '$49.990'}</span>
                </div>
              </div>

              {demoProduct ? (
                <Link
                  to="/tienda/$slug/producto/$id"
                  params={{ slug: demoProduct.storeSlug, id: demoProduct.id }}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 py-2.5 text-sm font-bold text-on-whatsapp shadow-sm transition-colors hover:bg-whatsapp/90"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Pedir por WhatsApp (Demo)</span>
                </Link>
              ) : (
                <Link
                  to="/tienda/$slug"
                  params={{ slug: showcaseSlug }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Abrir Tienda Demo</span>
                </Link>
              )}

              <div className="flex items-center justify-between pt-0.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-semibold text-primary">
                  <TrendingUp className="h-4 w-4" />
                  Pedidos con reserva automática
                </span>
                <span>Sin cobro por transacción</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}