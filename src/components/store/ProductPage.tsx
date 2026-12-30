import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { tenantCatalogQuery } from '@/lib/store.queries';
import { formatMoney, storeMoney, usdReference } from '@/lib/currency';
import { useOrder } from '@/components/store/OrderDialog';
import { designStyle } from '@/lib/design';
import { isModuleOn, readModules } from '@/lib/modules';
import { isLowStock, productAvailable, variantAvailable, variantsOf } from '@/lib/variants';
import { matchingVariants, productAxes, selectedProduct, type Selection } from '@/lib/product-options';
import { useCart } from '@/stores/cart';
import { StoreVisitTracker } from './StoreVisitTracker';

export function ProductPage({ id, slug = 'segundo-paso' }: { id: string; slug?: string }) {
  const { data } = useSuspenseQuery(tenantCatalogQuery(slug));
  const product = data.products.find(p => p.id === id);
  const mods = data.store.modules;
  const money = storeMoney(data.design);
  const [selection, setSelection] = useState<Selection>({});
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  if (!product) return <main style={designStyle(data.design)} className="mx-auto min-h-screen max-w-5xl px-5 py-8"><Button asChild variant="outline"><a href={`/tienda/${slug}`}>Volver a la tienda</a></Button><h1 className="mt-12 font-display text-3xl">Producto no disponible</h1></main>;
  const gallery = isModuleOn(mods, 'fotos') && Array.isArray(product.images) && product.images.length ? product.images as string[] : [product.image];
  const variants = variantsOf(product);
  const configuredAxes = readModules(mods)['variantes']?.axes ?? [];
  const axes = productAxes(product, configuredAxes);
  const effectiveSelection = Object.fromEntries(axes.map(a => [a.key, selection[a.key] ?? (a.values.length === 1 ? a.values[0] ?? '' : '')]).filter(([, value]) => value));
  const line = selectedProduct(product, effectiveSelection, configuredAxes);
  const matches = matchingVariants(product, effectiveSelection, configuredAxes);
  const units = variants.length ? matches.reduce((sum, v) => sum + variantAvailable(v), 0) : productAvailable(product);
  const soldOut = productAvailable(product) < 1;
  const needsChoice = axes.some(a => !effectiveSelection[a.key]);
  const canOrder = Boolean(data.store.whatsapp) && !soldOut && !needsChoice && Boolean(line) && units > 0;
  const attrs = isModuleOn(mods, 'atributos') ? Object.entries(product.attributes ?? {}).filter(([k, v]) => v && !/^(tallas?|colores?|color|descripci[oó]n|description)$/i.test(k)) : [];
  const description = Object.entries(product.attributes ?? {}).find(([k]) => /^(descripci[oó]n|description)$/i.test(k))?.[1];
  const go = (d: number) => { const n = (index + d + gallery.length) % gallery.length; setIndex(n); document.getElementById(`foto-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }); };
  return <main style={designStyle(data.design)} className="mx-auto min-h-screen max-w-5xl px-5 py-8">
    <StoreVisitTracker storeId={data.store.id} slug={slug} />
    <Button asChild variant="outline"><a href={`/tienda/${slug}`}>Volver a la tienda</a></Button>
    <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
      <div>
        <div className="relative">
          <div className="flex snap-x snap-mandatory overflow-x-auto rounded-md" onScroll={e => { const el = e.currentTarget; setIndex(Math.round(el.scrollLeft / el.clientWidth)); }}>
            {gallery.map((src, i) => <Button variant="ghost" key={src + i} id={`foto-${i}`} type="button" className="h-auto w-full shrink-0 snap-start overflow-hidden p-0" onClick={() => { setIndex(i); setZoom(true); }} aria-label={`Ampliar foto ${i + 1}`}><img src={src} alt={`${product.brand} ${product.model} foto ${i + 1}`} loading={i ? 'lazy' : 'eager'} className="aspect-[4/5] w-full object-cover object-top" /></Button>)}
          </div>
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-background/90 p-2"><ZoomIn className="h-4 w-4" /></span>
          {gallery.length > 1 && <><Button size="icon" variant="secondary" className="absolute left-2 top-1/2 -translate-y-1/2" aria-label="Foto anterior" onClick={() => go(-1)}><ChevronLeft /></Button><Button size="icon" variant="secondary" className="absolute right-2 top-1/2 -translate-y-1/2" aria-label="Foto siguiente" onClick={() => go(1)}><ChevronRight /></Button></>}
        </div>
        {gallery.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto">{gallery.map((src, i) => <Button variant="ghost" key={src + i} type="button" onClick={() => go(i - index)} aria-label={`Ver foto ${i + 1}`} className={`h-16 w-16 shrink-0 overflow-hidden rounded border-2 p-0 ${i === index ? 'border-primary' : 'border-transparent'}`}><img src={src} alt="" className="h-full w-full object-cover object-top" /></Button>)}</div>}
      </div>
      <div className="min-w-0 break-words">
        <p className="text-muted-foreground">{product.brand}</p><h1 className="mt-2 font-display text-3xl">{product.model}</h1>
        {description && <p className="mt-6 whitespace-pre-line text-muted-foreground">{description}</p>}
        <p className={`mt-2 ${product.condition ? 'inline-flex rounded-full bg-brand-100 px-3 py-1 text-sm text-brand-700' : 'text-muted-foreground'}`}>{product.condition}</p>
        <p className="mt-6 text-2xl font-semibold">{formatMoney(line?.price ?? product.price, money)}</p>
        {usdReference(line?.price ?? product.price, money) && <p className="mt-1 text-sm text-muted-foreground">{usdReference(line?.price ?? product.price, money)}</p>}
        {axes.map(axis => <fieldset key={axis.key} className="mt-6"><legend className="mb-2 font-medium">{axis.label}</legend><div className="flex flex-wrap gap-2">{axis.values.map(value => {
          const next = { ...effectiveSelection, [axis.key]: value };
          const out = variants.length > 0 && !matchingVariants(product, next, configuredAxes).some(v => variantAvailable(v) > 0);
          return <Button key={value} type="button" size="sm" variant={effectiveSelection[axis.key] === value ? 'default' : 'outline'} disabled={out || soldOut} aria-pressed={effectiveSelection[axis.key] === value} className={`h-auto min-h-9 max-w-full whitespace-normal break-words ${out ? 'line-through' : ''}`} onClick={() => setSelection(next)}>{value}</Button>;
        })}</div></fieldset>)}
        {!soldOut && <p className="mt-4 text-sm text-muted-foreground">Stock disponible: {units}</p>}
        {soldOut ? <p className="mt-4 font-semibold text-destructive">Agotado</p> : isLowStock(units) && <p className="mt-4 font-semibold text-primary">Quedan pocas unidades</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button className={`h-auto min-h-11 max-w-full whitespace-normal ${canOrder ? "bg-whatsapp text-on-whatsapp hover:bg-whatsapp/90" : ""}`} disabled={!canOrder} size="lg" onClick={() => { if (line) useOrder.getState().show({ storeId: data.store.id, phone: data.store.whatsapp, slug, lines: [{ product: line, qty: 1 }], money }); }}>
            {canOrder && <WhatsAppIcon className="h-4 w-4" />}
            {soldOut ? 'Agotado' : needsChoice ? 'Elige tus opciones' : units < 1 ? 'Reservado' : 'Comprar por WhatsApp'}
          </Button>
          <Button className="h-auto min-h-11 max-w-full whitespace-normal" variant="outline" size="lg" disabled={soldOut || needsChoice || !line || units < 1} onClick={() => { if (line) useCart.getState().add({ ...line, store_id: data.store.id }); }}>Agregar al carrito</Button>
        </div>
        {attrs.length > 0 && <section className="mt-10"><h2 className="text-lg font-semibold">Ficha técnica</h2><dl className="mt-3 divide-y divide-border text-sm">{attrs.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-muted-foreground">{k}</dt><dd className="text-right">{v}</dd></div>)}</dl></section>}
      </div>
    </div>
    <Dialog open={zoom} onOpenChange={setZoom}><DialogContent className="max-w-4xl p-2"><DialogTitle className="sr-only">Foto ampliada</DialogTitle><div className="max-h-[85vh] overflow-auto"><img src={gallery[index]} alt={`${product.brand} ${product.model}`} className="w-full cursor-zoom-in object-contain" onClick={e => e.currentTarget.classList.toggle('scale-150')} style={{ transformOrigin: 'center', transition: 'transform .2s' }} /></div></DialogContent></Dialog>
  </main>;
}
