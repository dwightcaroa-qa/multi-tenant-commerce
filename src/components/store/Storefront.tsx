
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useSuspenseQuery } from '@tanstack/react-query';
import { AccountLink } from '@/components/store/AccountLink';
import { tenantCatalogQuery } from '@/lib/store.queries';
import { useOrder } from '@/components/store/OrderDialog';
import { Button } from "@/components/ui/button";
import { CartDrawer } from "@/components/store/CartDrawer";
import { formatCLP, type Category } from "@/lib/products";
import { useCart, cartCount } from "@/stores/cart";
import { designStyle } from "@/lib/design";
import { isModuleOn, readModules } from "@/lib/modules";
import { filterProducts, filterValues, isLowStock, productAvailable, variantsOf, type Filters, type Sort } from "@/lib/variants";
import hero from "@/assets/hero.jpg";

export function Storefront({ slug = 'segundo-paso' }: { slug?: string }) {
  const { data: catalog } = useSuspenseQuery(tenantCatalogQuery(slug));
  const d = catalog.design;
  const products = catalog.products.filter(p => (p.stock ?? 0) > 0 && p.status !== 'vendido');
  const categories = catalog.categories;
  const [cat, setCat] = useState<Category | "todo">("todo");
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { lines, add, setOpen } = useCart();
  useEffect(() => { useCart.getState().selectStore(catalog.store.id); }, [catalog.store.id]);
  const count = cartCount(lines.filter(l => l.product.store_id === catalog.store.id));

  const mods = catalog.store.modules;
  const filtersOn = isModuleOn(mods, 'filtros');
  const variantsOn = isModuleOn(mods, 'variantes');
  const axes = variantsOn ? (readModules(mods)['variantes']?.axes ?? []) : [];
  const fields = isModuleOn(mods, 'atributos') ? catalog.store.product_fields : [];
  const [filters, setFilters] = useState<Filters>({ options: {}, attributes: {} });
  const [sort, setSort] = useState<Sort>('nuevos');
  const base = products.filter(
    (p) => (cat === "todo" || p.category === cat) && `${p.brand} ${p.model}`.toLowerCase().includes(q.toLowerCase()),
  );
  const list = filtersOn ? filterProducts(base, filters, sort) : base;
  const values = filterValues(products, axes, fields);
  const pick = (c: Category | "todo") => { setCat(c); setMenuOpen(false); document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" }); };
  const navItems = [...categories, { id: "about" as const, label: "Sobre Nosotros" }];

  return (
    <div className="min-h-screen bg-background" style={designStyle(d)}>
      <div className="bg-foreground py-2 text-center text-xs uppercase tracking-[0.2em] text-background">
        {d.announcement}
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menú">{menuOpen ? <X /> : <Menu />}</Button>
          <a href={`/tienda/${slug}`} className="max-w-48 break-words font-display text-lg uppercase md:text-2xl">{catalog.logo ? <img src={catalog.logo} alt={d.storeName} className="h-10 max-w-40 object-contain" /> : d.storeName}</a>
          <nav className="hidden max-w-[55%] flex-wrap gap-2 text-sm lg:flex">
            {navItems.map((c) => (
              <Button variant="ghost" key={c.id} onClick={() => (c.id === "about" ? document.getElementById("nosotros")?.scrollIntoView({ behavior: "smooth" }) : pick(c.id))}
                className={`uppercase transition-colors hover:text-primary ${cat === c.id ? "text-primary" : ""}`}>{c.label}</Button>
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
              <Button variant="ghost" key={c.id} onClick={() => (c.id === "about" ? (setMenuOpen(false), document.getElementById("nosotros")?.scrollIntoView()) : pick(c.id))} className="justify-start py-3 text-left uppercase">{c.label}</Button>
            ))}
          </nav>
        )}
      </header>

      <section className="relative min-h-[360px] overflow-hidden">
        {(d.heroImage || catalog.store.legacy_samples) && <img src={d.heroImage || hero} alt={d.storeName} width={1600} height={912} className="absolute inset-0 h-full w-full object-cover" />}
        {(d.heroImage || catalog.store.legacy_samples) && <div className="absolute inset-0 bg-foreground/50" />}
        <div className={`relative mx-auto flex min-h-[360px] max-w-7xl flex-col justify-center px-4 py-12 ${d.heroImage || catalog.store.legacy_samples ? "text-background" : "text-foreground"}`}>
          <p className="mb-3 text-xs uppercase tracking-[0.3em]">{d.heroKicker}</p>
          <h1 className="max-w-3xl break-words font-display text-4xl uppercase leading-tight md:text-6xl">{d.storeName}</h1>
          {d.subtitle && <p className="mt-4 text-xl">{d.subtitle}</p>}
          {d.heroTitle !== d.storeName && <p className="mt-3 max-w-2xl text-xl">{d.heroTitle}</p>}
          <p className="mt-4 max-w-md opacity-80">{d.heroText}</p>
          <Button size="lg" className="mt-8 w-fit uppercase tracking-wider" onClick={() => pick("todo")}>{d.heroButton}</Button>
        </div>
      </section>

      <section id="catalogo" className="mx-auto max-w-7xl px-4 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl uppercase">{categories.find((c) => c.id === cat)?.id === "todo" ? "Toda la colección" : categories.find((c) => c.id === cat)?.label}</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Button variant={cat === c.id ? 'default' : 'outline'} key={c.id} onClick={() => setCat(c.id)} className="text-sm">
                {c.id === "todo" ? "Todo" : c.label}
              </Button>
            ))}
          </div>
        </div>
        {filtersOn && <div className="mb-8 flex flex-wrap items-end gap-3 text-sm">
          <label className="space-y-1"><span className="block">Precio mínimo</span><input type="number" min={0} className="h-10 w-28 rounded-md border border-input bg-background px-2" value={filters.min ?? ''} onChange={e => setFilters({ ...filters, min: e.target.value ? Number(e.target.value) : undefined })} /></label>
          <label className="space-y-1"><span className="block">Precio máximo</span><input type="number" min={0} className="h-10 w-28 rounded-md border border-input bg-background px-2" value={filters.max ?? ''} onChange={e => setFilters({ ...filters, max: e.target.value ? Number(e.target.value) : undefined })} /></label>
          {axes.map(a => values.options[a]?.length ? <label key={a} className="space-y-1"><span className="block capitalize">{a}</span><select className="h-10 rounded-md border border-input bg-background px-2" value={filters.options[a] ?? ''} onChange={e => setFilters({ ...filters, options: { ...filters.options, [a]: e.target.value } })}><option value="">Todas</option>{values.options[a]?.map(v => <option key={v}>{v}</option>)}</select></label> : null)}
          {fields.map(f => values.attributes[f]?.length ? <label key={f} className="space-y-1"><span className="block">{f}</span><select className="h-10 rounded-md border border-input bg-background px-2" value={filters.attributes[f] ?? ''} onChange={e => setFilters({ ...filters, attributes: { ...filters.attributes, [f]: e.target.value } })}><option value="">Todos</option>{values.attributes[f]?.map(v => <option key={v}>{v}</option>)}</select></label> : null)}
          <label className="space-y-1"><span className="block">Ordenar</span><select className="h-10 rounded-md border border-input bg-background px-2" value={sort} onChange={e => setSort(e.target.value as Sort)}><option value="nuevos">Más nuevos</option><option value="precio-asc">Precio: menor a mayor</option><option value="precio-desc">Precio: mayor a menor</option></select></label>
          <Button variant="ghost" onClick={() => { setFilters({ options: {}, attributes: {} }); setSort('nuevos'); }}>Limpiar</Button>
        </div>}
        {list.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">No hay productos en esta categoría por ahora.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {list.map((p) => { const units = productAvailable(p); const choose = variantsOn && variantsOf(p).length > 0; return (
              <article key={p.id} className="group">
                <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                  <img src={p.image} alt={`${p.brand} ${p.model}`} loading="lazy" width={816} height={816} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  {p.condition && <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium">{p.condition}</span>}
                </div>
                <p className="mt-3 text-xs uppercase tracking-wider text-muted-foreground">{p.brand}</p>
                <h3 className="font-medium">{p.model}</h3>
                <p className="text-sm text-muted-foreground">{choose ? variantsOf(p).map(v => v.label).join(' · ') : p.size}</p>{isLowStock(units) && <p className="text-xs font-semibold text-primary">Quedan pocas unidades</p>}
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="font-semibold">{formatCLP(p.price)}</span>
                </div>
                {choose ? <Button asChild={units > 0} disabled={units < 1} className="mt-3 w-full uppercase tracking-wider">{units > 0 ? <a href={`/tienda/${slug}/producto/${encodeURIComponent(p.id)}`}>Elegir opción</a> : 'Agotado'}</Button> : <>
                <Button className="mt-3 w-full uppercase tracking-wider" disabled={!catalog.store.whatsapp || units < 1} onClick={() => useOrder.getState().show({ storeId: catalog.store.id, phone: catalog.store.whatsapp, slug, lines: [{ product: p, qty: 1 }] })}>{units < 1 ? 'Reservado' : 'Comprar'}</Button>
                <Button variant="outline" disabled={units < 1} className="mt-2 w-full uppercase tracking-wider hover:bg-foreground hover:text-background" onClick={() => add(p)}>Agregar al carrito</Button></>}
              </article>
            ); })}
          </div>
        )}
      </section>

      {d.aboutText && <section id="nosotros" className="bg-secondary">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-20 md:grid-cols-2">
          <h2 className="font-display text-4xl uppercase md:text-5xl">{d.aboutTitle}</h2>
          <p className="text-lg text-muted-foreground">{d.aboutText}</p>
        </div>
      </section>}

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">© {new Date().getFullYear()} {d.storeName} · {d.footerText}</footer>
      <CartDrawer slug={slug} />
    </div>
  );
}
