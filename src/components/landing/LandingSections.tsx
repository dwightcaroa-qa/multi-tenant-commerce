import { Link } from '@tanstack/react-router';
import {
  BadgeCheck,
  BadgeDollarSign,
  ClipboardCheck,
  ImagePlus,
  Link2,
  MessageCircle,
  Package,
  Share2,
  Smile,
  Store,
  Headset,
  Zap,
} from 'lucide-react';
import { storeTypeLabel } from '@/lib/modules';
import { defaultMoney, formatMoney } from '@/lib/currency';
import type { FeaturedProduct } from '@/lib/store.functions';
import { advisorWhatsAppUrl } from './ShopeeclikHeader';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';

export function MetricsStrip({ storeCount, productCount }: { storeCount: number; productCount: number }) {
  const metrics = [
    { icon: Store, eyebrow: 'Negocios activos', value: `${storeCount}`, caption: 'Tiendas operando con su enlace propio', accent: 'text-primary' },
    { icon: Package, eyebrow: 'Catálogo vivo', value: `${productCount}`, caption: 'Productos disponibles para pedir hoy', accent: 'text-primary' },
    { icon: Smile, eyebrow: 'Canal directo', value: '100%', caption: 'Pedidos enviados directo a tu WhatsApp', accent: 'text-primary' },
    { icon: BadgeDollarSign, eyebrow: 'Tu margen', value: '$0', caption: 'Comisiones cobradas por cada venta', accent: 'text-brand-amber', valueClass: 'text-primary' },
  ];

  return (
    <section className="w-full border-y border-border/50 bg-card py-10 shadow-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {metrics.map(item => {
            const Icon = item.icon;
            return (
              <div key={item.eyebrow} className="flex flex-col gap-1.5 rounded-xl border border-border/40 bg-brand-surface-low/70 p-4">
                <div className={`flex items-center gap-1.5 ${item.accent}`}>
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{item.eyebrow}</span>
                </div>
                <span className={`font-brand text-3xl font-extrabold tracking-tight sm:text-4xl ${item.valueClass ?? 'text-brand-indigo'}`}>
                  {item.value}
                </span>
                <span className="text-xs text-muted-foreground sm:text-sm">{item.caption}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FeaturedProductsSection({ products }: { products: FeaturedProduct[] }) {
  if (products.length === 0) return null;

  return (
    <section className="w-full bg-brand-surface-low/60 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Comercio en acción</span>
            <h2 className="mt-1 font-brand text-3xl font-bold tracking-tight text-brand-indigo">Vitrina de Productos Destacados</h2>
            <p className="mt-1 text-base text-muted-foreground">
              Haz clic y experimenta cómo tus clientes te compran al instante por WhatsApp
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-lime motion-safe:animate-pulse" />
            <span>Actualizado en tiempo real</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map(product => (
            <article
              key={`${product.storeId}-${product.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-border/50 bg-card p-3 shadow-xs transition-all hover:shadow-lg hover:shadow-primary/15"
            >
              <div>
                <Link
                  to="/tienda/$slug/producto/$id"
                  params={{ slug: product.storeSlug, id: product.id }}
                  className="relative mb-3 block aspect-[4/5] w-full overflow-hidden rounded-xl bg-muted"
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={`${product.brand} ${product.model}`}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-300 motion-safe:group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <Store className="h-8 w-8" />
                    </div>
                  )}
                  {product.condition && (
                    <span className="absolute left-2 top-2 rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-700 shadow-xs">
                      {product.condition}
                    </span>
                  )}
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2 rounded-lg bg-background/90 px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur-md">
                    <span className="truncate text-foreground">{product.storeName}</span>
                    <span className="shrink-0 font-bold text-primary">{storeTypeLabel(product.storeType).split(' ')[0]}</span>
                  </div>
                </Link>

                <div className="px-1">
                  <h3 className="truncate text-base font-bold text-foreground">
                    {product.brand} {product.model}
                  </h3>
                  <div className="mt-1.5 mb-3 flex items-baseline justify-between gap-2">
                    <span className="text-lg font-extrabold text-primary">{formatMoney(product.price, { ...defaultMoney, currency: product.currency })}</span>
                    <span className="text-xs text-muted-foreground">{product.stock} disp.</span>
                  </div>
                </div>
              </div>

              <Link
                to="/tienda/$slug/producto/$id"
                params={{ slug: product.storeSlug, id: product.id }}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 py-2.5 text-sm font-bold text-on-whatsapp transition-colors hover:bg-whatsapp/90"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Pedir por WhatsApp</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const steps = [
    {
      number: '01',
      icon: ImagePlus,
      iconStyle: 'bg-brand-surface-low text-primary',
      title: 'Carga tus productos',
      body: 'Sube fotos directamente desde tu celular o computador, asigna precios, tallas, colores y controla tu stock en segundos.',
      badgeIcon: Zap,
      badgeText: 'Edición rápida desde tu panel',
    },
    {
      number: '02',
      icon: Share2,
      iconStyle: 'bg-brand-surface-high text-brand-indigo-accent',
      title: 'Comparte tu enlace único',
      body: 'Coloca tu link personalizado shopeeclik.lovable.app/tienda/tutienda en la bio de Instagram, TikTok o tus estados de WhatsApp.',
      badgeIcon: Link2,
      badgeText: 'Enlace independiente listo para compartir',
    },
    {
      number: '03',
      icon: ClipboardCheck,
      iconStyle: 'bg-brand-lime-soft text-brand-lime-foreground',
      title: 'Recibe pedidos ordenados',
      body: 'El cliente arma su carrito y te llega un mensaje estructurado con producto, talla, color y total listo para coordinar y cobrar.',
      badgeIcon: MessageCircle,
      badgeText: '100% integrado a tu WhatsApp',
    },
  ];

  return (
    <section id="como-funciona" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">Flujo ultra sencillo</span>
        <h2 className="mt-1 font-brand text-3xl font-bold tracking-tight text-brand-indigo">¿Cómo funciona Shopeeclik?</h2>
        <p className="mt-2 text-base text-muted-foreground">
          Sin instalaciones complejas ni pasarelas de pago engorrosas. Tu tienda lista en minutos.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {steps.map(step => {
          const Icon = step.icon;
          const BadgeIcon = step.badgeIcon;
          return (
            <div
              key={step.number}
              className="flex flex-col gap-4 rounded-2xl border border-border/50 bg-card p-6 shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${step.iconStyle}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="font-mono text-3xl font-bold text-brand-600">{step.number}</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-indigo">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
              <div className="mt-auto flex items-center gap-2 rounded-xl bg-brand-surface-low px-3 py-2 text-xs font-semibold text-muted-foreground">
                <BadgeIcon className="h-4 w-4 shrink-0 text-primary" />
                <span>{step.badgeText}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function SetupBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
      <div className="surface-dark relative overflow-hidden rounded-3xl border border-border/20 bg-brand-dark p-6 text-brand-dark-foreground shadow-2xl shadow-brand-dark/40 md:p-10">
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full bg-brand-indigo-accent/40 blur-3xl" />

        <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="flex max-w-2xl flex-col gap-3">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/40 bg-primary/20 px-3.5 py-1 text-xs font-bold text-brand-dark-foreground">
              <Headset className="h-4 w-4 text-brand-lime" />
              <span className="text-brand-lime">Acompañamiento Gratuito 1 a 1</span>
            </div>
            <h2 className="font-brand text-3xl font-extrabold tracking-tight text-brand-dark-foreground sm:text-4xl">
              ¿Quieres que armemos tu catálogo hoy mismo?
            </h2>
            <p className="text-base leading-relaxed text-brand-dark-muted">
              Envíanos tus fotos y precios por WhatsApp y te ayudamos a dejar tu tienda y logotipo configurados en minutos.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-brand-dark-muted">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-brand-lime" />
                Sin tarjeta de crédito
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-brand-lime" />
                Asesoría humana por chat
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-brand-lime" />
                Publicación inmediata
              </span>
            </div>
          </div>

          <div className="w-full shrink-0 lg:w-auto">
            <a
              href={advisorWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-whatsapp px-7 py-4 text-center text-[15px] font-bold text-on-whatsapp shadow-lg transition-colors hover:bg-whatsapp/90 lg:w-auto"
            >
              <WhatsAppIcon className="h-5 w-5" />
              <span>Hablar con un asesor Shopeeclik</span>
            </a>
            <p className="mt-2 text-center text-xs text-brand-dark-muted">Atención directa por WhatsApp</p>
          </div>
        </div>
      </div>
    </section>
  );
}