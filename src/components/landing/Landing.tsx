import { Link } from '@tanstack/react-router';
import { ArrowRight, MessageCircle, Search, ShoppingBag, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StoreDirectory } from '@/components/store/StoreDirectory';

const benefits = [
  { icon: Store, title: 'Tiendas independientes', text: 'Descubre negocios locales con su propio catálogo y su propia marca.' },
  { icon: Search, title: 'Catálogo claro', text: 'Busca por marca o modelo y revisa precio, tallas y disponibilidad.' },
  { icon: MessageCircle, title: 'Pedido por WhatsApp', text: 'Envía tu pedido directo a la tienda, sin crear cuenta.' },
];

const steps = [
  { n: '01', title: 'Elige una tienda', text: 'Explora el directorio y entra a la tienda que te interese.' },
  { n: '02', title: 'Arma tu pedido', text: 'Agrega productos al carrito y elige talla o color.' },
  { n: '03', title: 'Confirma por WhatsApp', text: 'La tienda recibe tu pedido y te confirma la entrega.' },
];

export function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <header className="border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" className="font-display text-xl uppercase tracking-tight">Clickshop</Link>
          <Button asChild variant="ghost" size="sm">
            <Link to="/auth">Acceso de administradores</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Compra en tiendas locales</p>
        <h1 className="mt-4 max-w-3xl break-words font-display text-4xl uppercase leading-tight md:text-6xl">Todas tus tiendas favoritas en un solo lugar</h1>
        <p className="mt-6 max-w-xl text-base text-muted-foreground md:text-lg">Revisa catálogos, elige lo que quieres y haz tu pedido directo con cada tienda por WhatsApp.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href="#tiendas">Explorar tiendas <ArrowRight className="ml-2 h-4 w-4" /></a>
          </Button>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-4 pb-16 md:grid-cols-3">
        {benefits.map(b => (
          <Card key={b.title} className="min-w-0">
            <CardContent className="flex flex-col gap-4 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground"><b.icon className="h-5 w-5" /></div>
              <h2 className="break-words font-display text-xl uppercase">{b.title}</h2>
              <p className="text-sm text-muted-foreground">{b.text}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="bg-muted/40 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Cómo funciona</p>
          <h2 className="mt-2 font-display text-3xl uppercase md:text-4xl">Tres pasos y listo</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map(s => (
              <li key={s.n} className="min-w-0 border-t-2 border-primary pt-5">
                <span className="font-display text-3xl text-primary">{s.n}</span>
                <h3 className="mt-3 break-words font-display text-xl uppercase">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <StoreDirectory />

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="flex flex-col items-start gap-6 rounded-3xl bg-foreground p-8 text-background md:flex-row md:items-center md:justify-between md:p-12">
          <div className="min-w-0">
            <h2 className="break-words font-display text-3xl uppercase md:text-4xl">¿Tienes una tienda?</h2>
            <p className="mt-3 max-w-xl text-sm opacity-80 md:text-base">Administra tu catálogo, tu inventario y tus pedidos desde el panel de administración.</p>
          </div>
          <Button asChild variant="secondary" size="lg">
            <Link to="/auth"><ShoppingBag className="mr-2 h-4 w-4" />Entrar al panel</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
