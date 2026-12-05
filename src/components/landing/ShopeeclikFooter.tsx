import { Link } from '@tanstack/react-router';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { demoStore } from '@/lib/demo-store';
import type { DirectoryStore } from '@/lib/store.functions';
import { advisorWhatsAppUrl, ShopeeclikLogo } from './ShopeeclikHeader';

export function ShopeeclikFooter({ stores }: { stores: DirectoryStore[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 w-full border-t border-border/50 bg-brand-surface-low">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <ShopeeclikLogo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              La plataforma de catálogos online diseñada para emprendedores y marcas independientes. Gestiona productos, inventario y pedidos directo por WhatsApp.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-base font-bold text-brand-indigo">Explorar</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li><Link to="/" className="transition-colors hover:text-primary">Inicio</Link></li>
              <li><Link to="/tienda/$slug" params={{ slug: demoStore.slug }} className="transition-colors hover:text-primary">Tienda Demo</Link></li>
              <li><Link to="/directorio" className="transition-colors hover:text-primary">Directorio de Tiendas</Link></li>
              <li><a href="/#como-funciona" className="transition-colors hover:text-primary">Cómo Funciona</a></li>
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-base font-bold text-brand-indigo">Tiendas activas</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {stores.slice(0, 5).map(store => (
                <li key={store.id}>
                  <Link to="/tienda/$slug" params={{ slug: store.slug }} className="transition-colors hover:text-primary">
                    {store.name}
                  </Link>
                </li>
              ))}
              {stores.length === 0 && (
                <li><Link to="/directorio" className="transition-colors hover:text-primary">Ver directorio</Link></li>
              )}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-base font-bold text-brand-indigo">Acceso y ayuda</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li><Link to="/auth" search={{ redirect: '/admin' }} className="transition-colors hover:text-primary">Acceso para tiendas</Link></li>
              <li><Link to="/perfil" className="transition-colors hover:text-primary">Mi perfil</Link></li>
              <li>
                <a href={advisorWhatsAppUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-whatsapp px-3 py-2 text-on-whatsapp transition-colors hover:bg-whatsapp/90">
                  <WhatsAppIcon className="h-4 w-4" />
                  Atención por WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/40 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {year} Shopeeclik. Todos los derechos reservados. Tu tienda a un solo clik.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-brand-lime" />
              Plataforma en línea
            </span>
            <span>Hecho para emprendedores</span>
          </div>
        </div>
      </div>
    </footer>
  );
}