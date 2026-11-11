import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useSuspenseQuery } from '@tanstack/react-query';
import { AccountLink } from '@/components/store/AccountLink';
import { catalogQuery } from '@/lib/store.queries';
import { mergeCatalog } from '@/lib/catalog';
import { whatsappOrder } from '@/lib/whatsapp';
import { Button } from "@/components/ui/button";
import { CartDrawer } from "@/components/store/CartDrawer";
import { categories, formatCLP, type Category, type Product } from "@/lib/products";
import { useCart, cartCount } from "@/stores/cart";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => ({
    meta: [
      { title: "Segundo Paso — Calzado de segunda mano seleccionado" },
      { name: "description", content: "Zapatillas, botines y zapatos formales de segunda mano, revisados y con estilo. Envíos a todo Chile." },
      { property: "og:title", content: "Segundo Paso — Calzado de segunda mano" },
      { property: "og:description", content: "Moda circular: calzado vintage de calidad con envíos a todo Chile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const products = mergeCatalog(catalog.products as Product[]);
  const [cat, setCat] = useState<Category | "todo">("todo");
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { lines, add, setOpen } = useCart();
  const count = cartCount(lines);

  const list = products.filter(
    (p) => (cat === "todo" || p.category === cat) && `${p.brand} ${p.model}`.toLowerCase().includes(q.toLowerCase()),
  );
  const pick = (c: Category | "todo") => { setCat(c); setMenuOpen(false); document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" }); };
  const navItems = [...categories, { id: "about" as const, label: "Sobre Nosotros" }];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-foreground py-2 text-center text-xs uppercase tracking-[0.2em] text-background">
        ¡Envíos a todo Chile! · Calzado de segunda mano seleccionado con estilo
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <button className="lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menú">{menuOpen ? <X /> : <Menu />}</button>
          <a href="/" className="font-display text-2xl uppercase tracking-tight">{catalog.logo ? <img src={catalog.logo} alt="Segundo Paso" className="h-10 max-w-40 object-contain" /> : <>Segundo<span className="text-primary">Paso</span></>}</a>
          <nav className="hidden gap-6 text-sm lg:flex">
            {navItems.map((c) => (
              <button key={c.id} onClick={() => (c.id === "about" ? document.getElementById("nosotros")?.scrollIntoView({ behavior: "smooth" }) : pick(c.id))}
                className={`uppercase tracking-wider transition-colors hover:text-primary ${cat === c.id ? "text-primary" : ""}`}>{c.label}</button>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={() => setSearchOpen(!searchOpen)} aria-label="Buscar"><Search className="h-5 w-5" /></Button>
            <AccountLink />
            <Button variant="ghost" size="icon" className="relative" onClick={() => setOpen(true)} aria-label="Carrito">
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{count}</span>}
            </Button>
          </div>
        </div>
        {searchOpen && (
          <div className="border-t border-border px-4 py-3">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca por marca o modelo…" className="mx-auto block w-full max-w-xl rounded-full border border-input bg-card px-5 py-2 outline-none focus:ring-2 focus:ring-ring" />
          </div>
        )}
        {menuOpen && (
          <nav className="flex flex-col border-t border-border px-4 py-2 lg:hidden">
            {navItems.map((c) => (
              <button key={c.id} onClick={() => (c.id === "about" ? (setMenuOpen(false), document.getElementById("nosotros")?.scrollIntoView()) : pick(c.id))} className="py-3 text-left uppercase tracking-wider">{c.label}</button>
            ))}
          </nav>
        )}
      </header>

      <section className="relative h-[78vh] min-h-[480px] overflow-hidden">
        <img src={hero} alt="Calzado de segunda mano en escalera" width={1600} height={912} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-16 text-background">
          <p className="mb-3 text-xs uppercase tracking-[0.3em]">Moda circular</p>
          <h1 className="max-w-3xl font-display text-5xl uppercase leading-[0.9] md:text-7xl">Pasos con historia. Estilo sin fecha.</h1>
          <p className="mt-4 max-w-md text-background/80">Calzado vintage revisado a mano, listo para su segunda vida.</p>
          <Button size="lg" className="mt-8 w-fit uppercase tracking-wider" onClick={() => pick("todo")}>Ver colección</Button>
        </div>
      </section>

      <section id="catalogo" className="mx-auto max-w-7xl px-4 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl uppercase">{categories.find((c) => c.id === cat)?.id === "todo" ? "Toda la colección" : categories.find((c) => c.id === cat)?.label}</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button key={c.id} onClick={() => setCat(c.id)} className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${cat === c.id ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}>
                {c.id === "todo" ? "Todo" : c.label}
              </button>
            ))}
          </div>
        </div>
        {list.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">No hay productos en esta categoría por ahora.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {list.map((p) => (
              <article key={p.id} className="group">
                <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                  <img src={p.image} alt={`${p.brand} ${p.model}`} loading="lazy" width={816} height={816} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium">{p.condition}</span>
                </div>
                <p className="mt-3 text-xs uppercase tracking-wider text-muted-foreground">{p.brand}</p>
                <h3 className="font-medium">{p.model}</h3>
                <p className="text-sm text-muted-foreground">Talla {p.size}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="font-semibold">{formatCLP(p.price)}</span>
                </div>
                <Button className="mt-3 w-full uppercase tracking-wider" onClick={() => window.open(whatsappOrder([{ product: p, qty: 1 }], window.location.origin), '_blank', 'noopener,noreferrer')}>Comprar</Button>
                <Button variant="outline" className="mt-2 w-full uppercase tracking-wider hover:bg-foreground hover:text-background" onClick={() => add(p)}>Agregar al carrito</Button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="nosotros" className="bg-secondary">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-20 md:grid-cols-2">
          <h2 className="font-display text-4xl uppercase md:text-5xl">Sobre nosotros</h2>
          <p className="text-lg text-muted-foreground">Seleccionamos, limpiamos y revisamos cada par para darle una segunda vida. Menos desperdicio, más estilo: moda circular hecha en Chile.</p>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">© {new Date().getFullYear()} Segundo Paso · Envíos a todo Chile</footer>
      <CartDrawer />
    </div>
  );
}
