import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Menu, MessageCircle, Rocket, ShoppingBag, X } from 'lucide-react';
import { AccountLink } from '@/components/store/AccountLink';
import { demoStore } from '@/lib/demo-store';
import { salesPhone } from '@/lib/whatsapp';

export const advisorWhatsAppUrl = `https://wa.me/${salesPhone}?text=${encodeURIComponent('Hola equipo Shopeeclik, quiero crear mi catálogo online y recibir asesoría para mi tienda.')}`;

export function ShopeeclikLogo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/20 bg-card shadow-xs">
        <ShoppingBag className="h-5 w-5 text-primary" />
      </span>
      <span className="font-brand text-xl font-extrabold tracking-tight text-brand-indigo">shopeeclik</span>
    </Link>
  );
}

export function ShopeeclikHeader({ active = 'inicio' }: { active?: 'inicio' | 'directorio' }) {
  const [open, setOpen] = useState(false);
  const navLink = (isCurrent: boolean) =>
    `text-[15px] font-semibold transition-colors ${isCurrent ? 'text-primary font-bold' : 'text-muted-foreground hover:text-primary'}`;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/90 backdrop-blur-xl shadow-xs">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <ShopeeclikLogo />
          <nav aria-label="Navegación principal" className="hidden items-center gap-6 lg:flex">
            <Link to="/" className={navLink(active === 'inicio')}>Inicio</Link>
            <Link to="/tienda/$slug" params={{ slug: demoStore.slug }} className={navLink(false)}>Tienda Demo</Link>
            <Link to="/directorio" className={navLink(active === 'directorio')}>Directorio</Link>
            <a href="/#como-funciona" className={navLink(false)}>Cómo Funciona</a>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={advisorWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-lg bg-brand-surface-low px-3.5 py-2 text-[13px] font-semibold text-primary transition-colors hover:bg-brand-surface-high sm:inline-flex"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Asesor WhatsApp</span>
          </a>
          <Link
            to="/auth"
            search={{ redirect: '/admin' }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-bold text-primary-foreground shadow-sm transition-all hover:opacity-95 sm:px-4"
          >
            <Rocket className="h-4 w-4" />
            <span className="hidden xs:inline sm:inline">Crear Mi Tienda</span>
            <span className="sm:hidden">Crear</span>
          </Link>
          <AccountLink className="rounded-lg border-border/60" />
          <button
            type="button"
            onClick={() => setOpen(v => !v)}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border/60 bg-card text-foreground lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Menú móvil" className="border-t border-border/40 bg-card px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/" onClick={() => setOpen(false)} className={navLink(active === 'inicio')}>Inicio</Link>
            <Link to="/tienda/$slug" params={{ slug: demoStore.slug }} onClick={() => setOpen(false)} className={navLink(false)}>Tienda Demo</Link>
            <Link to="/directorio" onClick={() => setOpen(false)} className={navLink(active === 'directorio')}>Directorio</Link>
            <a href="/#como-funciona" onClick={() => setOpen(false)} className={navLink(false)}>Cómo Funciona</a>
            <a
              href={advisorWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-brand-surface-low px-4 py-2.5 text-sm font-semibold text-primary"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Asesor WhatsApp</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}