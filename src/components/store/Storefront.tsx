
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useSuspenseQuery } from '@tanstack/react-query';
import { tenantCatalogQuery } from '@/lib/store.queries';
import { Button } from "@/components/ui/button";
import { CartDrawer } from "@/components/store/CartDrawer";
import { AccountLink } from "@/components/store/AccountLink";
import type { Category } from "@/lib/products";
import { formatMoney, priceFromInput, priceStep, priceToInput, storeMoney, usdReference } from "@/lib/currency";
import { useCart, cartCount } from "@/stores/cart";
import { designStyle } from "@/lib/design";
import { isModuleOn, readModules } from "@/lib/modules";
import { availableSizes, isSizeAxis } from "@/lib/product-sizes";
import { filterProducts, filterValues, productAvailable, type Filters, type Sort } from "@/lib/variants";
import hero from "@/assets/hero.jpg";
import { StoreVisitTracker } from './StoreVisitTracker';
import { ServiceShowcase } from './ServiceShowcase';
import { SocialLinks } from './SocialLinks';

export function Storefront({ slug = 'segundo-paso' }: { slug?: string }) {
  const { data: catalog } = useSuspenseQuery(tenantCatalogQuery(slug));
  const d = catalog.design;
  const money = storeMoney(d);
  const servicesOn = catalog.store.store_type === 'servicio';
  const merchOn = !servicesOn || isModuleOn(catalog.store.modules, 'merch');
  const address = (catalog.store.address ?? '').trim();
  const locationUrl = address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : '';
  const products = catalog.products.filter(p => (p.stock ?? 0) > 0 && p.status !== 'vendido');
  const categories = catalog.categories;
  const [cat, setCat] = useState<Category | "todo">("todo");
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { lines, setOpen } = useCart();
  useEffect(() => { useCart.getState().selectStore(catalog.store.id); }, [catalog.store.id]);
  const count = cartCount(lines.filter((l: (typeof lines)[number]) => l.product.store_id === catalog.store.id));

  const mods = catalog.store.modules;
  const filtersOn = isModuleOn(mods, 'filtros');
  const variantsOn = isModuleOn(mods, 'variantes');
  const axes = variantsOn ? (readModules(mods)['variantes']?.axes ?? []) : [];
  const otherAxes = axes.filter((a) => !isSizeAxis(a));
  const fields = isModuleOn(mods, 'atributos') ? catalog.store.product_fields : [];
  const otherFields = fields.filter((f) => !isSizeAxis(f));
  const [filters, setFilters] = useState<Filters>({ options: {}, attributes: {} });
  const [sort, setSort] = useState<Sort>('nuevos');
  const sizes = availableSizes(products, axes);
  const base = products.filter(
    (p) => (cat === "todo" || p.category === cat) && `${p.brand} ${p.model}`.toLowerCase().includes(q.toLowerCase()),
  );
  const list = filtersOn ? filterProducts(base, filters, sort, axes) : base;
  const values = filterValues(products, otherAxes, otherFields);
  const hasActiveFilters = Boolean(
    cat !== 'todo' || q.trim() || filters.size || filters.min != null || filters.max != null ||
    Object.values(filters.options).some(Boolean) || Object.values(filters.attributes).some(Boolean) || sort !== 'nuevos',
  );
  const clearFilters = () => { setCat('todo'); setQ(''); setFilters({ options: {}, attributes: {} }); setSort('nuevos'); };
  const parsePrice = (raw: string) => { const n = Number(raw); return raw.trim() !== '' && Number.isFinite(n) && n >= 0 ? priceFromInput(n, money) : undefined; };
  const pick = (c: Category | "todo") => { setCat(c); setMenuOpen(false); document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" }); };
  const goTo = (id: string) => {
    setMenuOpen(false);
    if (id === 'inicio') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    if (id === 'catalogo') setCat('todo');
    document.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'start' });
  };
  const navItems: { id: string; label: string; href?: string }[] = servicesOn
    ? [
        { id: 'servicios', label: 'Artistas' },
        ...(merchOn ? [{ id: 'catalogo', label: 'Mercancía' }] : []),
        { id: 'nosotros', label: 'Sobre nosotros' },
        ...(locationUrl ? [{ id: 'ubicacion', label: 'Ubicación', href: locationUrl }] : []),
      ]
    : [
        { id: 'inicio', label: 'Inicio' },
        { id: 'catalogo', label: 'Catálogo' },
        { id: 'nosotros', label: 'Sobre nosotros' },
        { id: 'contacto', label: 'Contacto' },
      ];

  return (
    <div id="inicio" className="min-h-screen bg-background" style={designStyle(d)}>
      <StoreVisitTracker storeId={catalog.store.id} slug={slug} />
      <div className="bg-foreground py-2 text-center text-xs uppercase tracking-[0.2em] text-background">
        {d.announcement}
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4">
          <Button variant="ghost" size="icon" className="shrink-0 lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menú">{menuOpen ? <X /> : <Menu />}</Button>
          <a href={`/tienda/${slug}`} title={d.storeName} className={`min-w-0 max-w-48 flex-1 truncate lg:flex-none ${servicesOn ? 'font-brand text-lg font-bold md:text-2xl' : 'font-display text-lg uppercase md:text-2xl'}`}>{catalog.logo ? <img src={catalog.logo} alt={d.storeName} className="h-10 max-w-32 object-contain sm:max-w-40" /> : d.storeName}</a>
          <nav aria-label="Navegación de la tienda" className="hidden min-w-0 flex-1 flex-nowrap items-center justify-center gap-0.5 text-sm lg:flex">
            {navItems.map((item) => item.href ? (
              <Button asChild variant="ghost" key={item.id} className="shrink-0 whitespace-nowrap px-2 text-xs uppercase transition-colors hover:text-primary xl:px-3 xl:text-sm">
                <a href={item.href} target="_blank" rel="noopener noreferrer" title="Abrir ubicación en Google Maps">{item.label}</a>
              </Button>
            ) : (
              <Button variant="ghost" key={item.id} onClick={() => goTo(item.id)} className="shrink-0 whitespace-nowrap px-2 text-xs uppercase transition-colors hover:text-primary xl:px-3 xl:text-sm">{item.label}</Button>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-0.5">
            <Button variant="ghost" size="icon" className="shrink-0" onClick={() => setSearchOpen(!searchOpen)} aria-label="Buscar"><Search className="h-5 w-5" /></Button>
            <AccountLink />
            {merchOn && <Button variant="ghost" size="icon" className="relative" onClick={() => setOpen(true)} aria-label="Carrito">
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{count}</span>}
            </Button>}
          </div>
        </div>
        {searchOpen && (
          <div className="border-t border-border px-4 py-3">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca por marca o modelo…" className="mx-auto block w-full max-w-xl rounded-full border border-input bg-card px-5 py-2 outline-none focus:ring-2 focus:ring-ring" />
          </div>
        )}
        {menuOpen && (
          <nav aria-label="Navegación de la tienda" className="flex flex-nowrap gap-0 overflow-x-auto border-t border-border px-2 py-2 lg:hidden">
            {navItems.map((item) => item.href ? (
              <Button asChild variant="ghost" key={item.id} className="h-11 shrink-0 whitespace-nowrap px-2 text-xs uppercase">
                <a href={item.href} target="_blank" rel="noopener noreferrer" title="Abrir ubicación en Google Maps" onClick={() => setMenuOpen(false)}>{item.label}</a>
              </Button>
            ) : (
              <Button variant="ghost" key={item.id} onClick={() => goTo(item.id)} className="h-11 shrink-0 whitespace-nowrap px-2 text-xs uppercase">{item.label}</Button>
            ))}
          </nav>
        )}
      </header>

      <section className="relative min-h-[360px] overflow-hidden">
        {(d.heroImage || catalog.store.legacy_samples) && <img src={d.heroImage || hero} alt={d.storeName} width={1600} height={912} className="absolute inset-0 h-full w-full object-cover" />}
        {(d.heroImage || catalog.store.legacy_samples) && <div className="absolute inset-0 bg-foreground/50" />}
        <div className={`relative mx-auto flex min-h-[360px] max-w-7xl flex-col justify-center px-4 py-12 ${d.heroImage || catalog.store.legacy_samples ? "text-background" : "text-foreground"}`}>
          <p className="mb-3 text-xs uppercase tracking-[0.3em]">{d.heroKicker}</p>
          <h1 className={`max-w-3xl break-words text-4xl leading-tight md:text-6xl ${servicesOn ? 'font-brand font-bold tracking-tight' : 'font-display uppercase'}`}>{d.storeName}</h1>
          {d.subtitle && <p className="mt-4 text-xl">{d.subtitle}</p>}
          {d.heroTitle !== d.storeName && <p className="mt-3 max-w-2xl text-xl">{d.heroTitle}</p>}
          <p className="mt-4 max-w-md opacity-80">{d.heroText}</p>
          <Button size="lg" className="mt-8 w-fit uppercase tracking-wider" onClick={() => servicesOn ? document.getElementById('servicios')?.scrollIntoView({ behavior: 'smooth' }) : pick("todo")}>{servicesOn ? 'Ver profesionales y agendar' : d.heroButton}</Button>
        </div>
      </section>

      {servicesOn && <ServiceShowcase storeId={catalog.store.id} storeName={catalog.store.name} slug={slug} professionals={catalog.professionals} slots={catalog.serviceSlots} images={catalog.serviceImages} money={money} />}

      {merchOn && <section id="catalogo" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl uppercase">{categories.find((c) => c.id === cat)?.id === "todo" ? (servicesOn ? 'Merch / Productos adicionales' : 'Toda la colección') : categories.find((c) => c.id === cat)?.label}</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Button variant={cat === c.id ? 'default' : 'outline'} key={c.id} onClick={() => setCat(c.id)} className="text-sm uppercase">
                {c.id === "todo" ? "Todo" : c.label}
              </Button>
            ))}
          </div>
        </div>
        {filtersOn && <div className="mb-8 flex flex-wrap items-end gap-3 text-sm">
          {sizes.length > 0 && (
            <label className="space-y-1">
              <span className="block">Talla</span>
              <select className="h-11 rounded-md border border-input bg-background px-3 text-foreground" value={filters.size ?? ''} onChange={e => setFilters({ ...filters, size: e.target.value || undefined })}>
                <option value="">Todas las tallas</option>
                {sizes.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          )}
          <label className="space-y-1"><span className="block">Precio mínimo</span><input type="number" min={0} step={priceStep(money)} className="h-11 w-28 rounded-md border border-input bg-background px-3 text-foreground" value={filters.min == null ? '' : priceToInput(filters.min, money)} onChange={e => setFilters({ ...filters, min: parsePrice(e.target.value) })} /></label>
          <label className="space-y-1"><span className="block">Precio máximo</span><input type="number" min={0} step={priceStep(money)} className="h-11 w-28 rounded-md border border-input bg-background px-3 text-foreground" value={filters.max == null ? '' : priceToInput(filters.max, money)} onChange={e => setFilters({ ...filters, max: parsePrice(e.target.value) })} /></label>
          {otherAxes.map(a => values.options[a]?.length ? <label key={a} className="space-y-1"><span className="block capitalize">{a}</span><select className="h-11 rounded-md border border-input bg-background px-3 text-foreground" value={filters.options[a] ?? ''} onChange={e => setFilters({ ...filters, options: { ...filters.options, [a]: e.target.value } })}><option value="">Todas</option>{values.options[a]?.map(v => <option key={v}>{v}</option>)}</select></label> : null)}
          {otherFields.map(f => values.attributes[f]?.length ? <label key={f} className="space-y-1"><span className="block">{f}</span><select className="h-11 rounded-md border border-input bg-background px-3 text-foreground" value={filters.attributes[f] ?? ''} onChange={e => setFilters({ ...filters, attributes: { ...filters.attributes, [f]: e.target.value } })}><option value="">Todos</option>{values.attributes[f]?.map(v => <option key={v}>{v}</option>)}</select></label> : null)}
          <label className="space-y-1"><span className="block">Ordenar</span><select className="h-11 rounded-md border border-input bg-background px-3 text-foreground" value={sort} onChange={e => setSort(e.target.value as Sort)}><option value="nuevos">Más nuevos</option><option value="precio-asc">Precio: menor a mayor</option><option value="precio-desc">Precio: mayor a menor</option></select></label>
          <Button variant="ghost" className="h-11" onClick={clearFilters}>Limpiar</Button>
        </div>}
        {list.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">
              {products.length === 0
                ? 'No hay productos disponibles por ahora.'
                : filters.size
                  ? `No encontramos productos en talla ${filters.size} con los filtros seleccionados.`
                  : 'No encontramos productos que coincidan con los filtros seleccionados.'}
            </p>
            {hasActiveFilters && <Button variant="outline" className="mt-4 h-11" onClick={clearFilters}>Limpiar filtros</Button>}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {list.map((p) => { const units = productAvailable(p); return (
              <article key={p.id} className="group min-w-0">
                <a href={`/tienda/${slug}/producto/${encodeURIComponent(p.id)}`} className="block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Ver ${p.brand} ${p.model}`}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-muted">
                    <img src={p.image} alt={`${p.brand} ${p.model}`} loading="lazy" width={816} height={1020} className="h-full w-full object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-105" />
                    {(units < 1 || p.condition) && <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] break-words rounded-full bg-brand-100 px-2 py-1 text-[11px] font-medium uppercase text-brand-700">{units < 1 ? 'Agotado' : p.condition}</span>}
                  </div>
                  <h3 className="mt-3 line-clamp-2 min-h-12 break-words text-base font-medium leading-6">{p.brand} {p.model}</h3>
                  <p className="mt-1 font-semibold">{formatMoney(p.price, money)}</p>
                  {usdReference(p.price, money) && <p className="text-xs text-muted-foreground">{usdReference(p.price, money)}</p>}
                </a>
              </article>
            ); })}
          </div>
        )}
      </section>}

      <section id="nosotros" className="scroll-mt-20 bg-secondary">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-20 md:grid-cols-2">
          <h2 className="font-display text-4xl uppercase md:text-5xl">{d.aboutTitle}</h2>
          {d.aboutText && <p className={servicesOn ? 'text-lg text-foreground' : 'text-lg text-muted-foreground'}>{d.aboutText}</p>}
        </div>
      </section>

      <footer id="contacto" className="scroll-mt-20 border-t border-border px-4 py-8 text-center text-sm text-muted-foreground"><SocialLinks owner={d.storeName} links={d} whatsapp={catalog.store.whatsapp} className="mb-4 justify-center" />© {new Date().getFullYear()} {d.storeName} · {d.footerText}</footer>
      <CartDrawer slug={slug} />
    </div>
  );
}
