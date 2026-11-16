import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { tenantCatalogQuery } from '@/lib/store.queries';
import { formatCLP } from '@/lib/products';
import { useOrder } from '@/components/store/OrderDialog';
import { designStyle } from '@/lib/design';
import { isModuleOn } from '@/lib/modules';
import { isLowStock, productAvailable, variantAvailable, variantsOf, withVariant } from '@/lib/variants';
import { useCart } from '@/stores/cart';

export function ProductPage({ id, slug = 'segundo-paso' }: { id: string; slug?: string }) {
  const { data } = useSuspenseQuery(tenantCatalogQuery(slug));
  const product = data.products.find(p => p.id === id);
  const mods = data.store.modules;
  const variantsOn = isModuleOn(mods, 'variantes');
  const [variantId, setVariantId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  if (!product) return <main style={designStyle(data.design)} className="mx-auto min-h-screen max-w-5xl px-5 py-8"><Button asChild variant="outline"><a href={`/tienda/${slug}`}>Volver a la tienda</a></Button><h1 className="mt-12 font-display text-3xl">Producto no disponible</h1></main>;
  const gallery = isModuleOn(mods, 'fotos') && Array.isArray(product.images) && product.images.length ? product.images as string[] : [product.image];
  const variants = variantsOn ? variantsOf(product) : [];
  const chosen = variants.find(v => v.id === variantId);
  const line = chosen ? withVariant(product, chosen) : product;
  const units = chosen ? variantAvailable(chosen) : productAvailable(product);
  const soldOut = productAvailable(product) < 1;
  const needsChoice = variants.length > 0 && !chosen;
  const attrs = isModuleOn(mods, 'atributos') ? Object.entries((product.attributes ?? {}) as Record<string, string>).filter(([, v]) => v) : [];
  const go = (d: number) => { const n = (index + d + gallery.length) % gallery.length; setIndex(n); document.getElementById(`foto-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }); };
  return <main style={designStyle(data.design)} className="mx-auto min-h-screen max-w-5xl px-5 py-8">
    <Button asChild variant="outline"><a href={`/tienda/${slug}`}>Volver a la tienda</a></Button>
    <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
      <div>
        <div className="relative">
          <div className="flex snap-x snap-mandatory overflow-x-auto rounded-md" onScroll={e => { const el = e.currentTarget; setIndex(Math.round(el.scrollLeft / el.clientWidth)); }}>
            {gallery.map((src, i) => <button key={src + i} id={`foto-${i}`} type="button" className="w-full shrink-0 snap-start" onClick={() => { setIndex(i); setZoom(true); }} aria-label={`Ampliar foto ${i + 1}`}><img src={src} alt={`${product.brand} ${product.model} foto ${i + 1}`} loading={i ? 'lazy' : 'eager'} className="aspect-square w-full object-cover" /></button>)}
          </div>
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-background/90 p-2"><ZoomIn className="h-4 w-4" /></span>
          {gallery.length > 1 && <><Button size="icon" variant="secondary" className="absolute left-2 top-1/2 -translate-y-1/2" aria-label="Foto anterior" onClick={() => go(-1)}><ChevronLeft /></Button><Button size="icon" variant="secondary" className="absolute right-2 top-1/2 -translate-y-1/2" aria-label="Foto siguiente" onClick={() => go(1)}><ChevronRight /></Button></>}
        </div>
        {gallery.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto">{gallery.map((src, i) => <button key={src + i} type="button" onClick={() => go(i - index)} aria-label={`Ver foto ${i + 1}`} className={`h-16 w-16 shrink-0 overflow-hidden rounded border-2 ${i === index ? 'border-primary' : 'border-transparent'}`}><img src={src} alt="" className="h-full w-full object-cover" /></button>)}</div>}
      </div>
      <div>
        <p className="text-muted-foreground">{product.brand}</p><h1 className="mt-2 font-display text-3xl">{product.model}</h1>
        {!variants.length && <p className="mt-6">{product.size}</p>}
        <p className="mt-2 text-muted-foreground">{product.condition}</p>
        <p className="mt-6 text-2xl font-semibold">{formatCLP(line.price)}</p>
        {variants.length > 0 && <fieldset className="mt-6"><legend className="mb-2 font-medium">Elige una opción</legend><div className="flex flex-wrap gap-2">{variants.map(v => { const out = variantAvailable(v) < 1; return <Button key={v.id} type="button" size="sm" variant={chosen?.id === v.id ? 'default' : 'outline'} disabled={out} aria-pressed={chosen?.id === v.id} className={out ? 'line-through' : ''} onClick={() => setVariantId(v.id)}>{v.label}</Button>; })}</div></fieldset>}
        {data.design.sizeGuide && isModuleOn(mods, 'guia_tallas') && <a className="mt-3 inline-block text-sm underline" href={data.design.sizeGuide} target="_blank" rel="noopener noreferrer">Ver guía de tallas</a>}
        {soldOut ? <p className="mt-4 font-semibold text-destructive">Agotado</p> : isLowStock(units) && <p className="mt-4 font-semibold text-primary">Quedan pocas unidades</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button disabled={!data.store.whatsapp || soldOut || needsChoice || units < 1} size="lg" onClick={() => useOrder.getState().show({ storeId: data.store.id, phone: data.store.whatsapp, slug, lines: [{ product: line, qty: 1 }] })}>{soldOut ? 'Agotado' : needsChoice ? 'Elige una opción' : units < 1 ? 'Reservado' : 'Comprar por WhatsApp'}</Button>
          <Button variant="outline" size="lg" disabled={soldOut || needsChoice || units < 1} onClick={() => useCart.getState().add({ ...line, store_id: data.store.id })}>Agregar al carrito</Button>
        </div>
        {attrs.length > 0 && <section className="mt-10"><h2 className="text-lg font-semibold">Ficha técnica</h2><dl className="mt-3 divide-y divide-border text-sm">{attrs.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-muted-foreground">{k}</dt><dd className="text-right">{v}</dd></div>)}</dl></section>}
      </div>
    </div>
    <Dialog open={zoom} onOpenChange={setZoom}><DialogContent className="max-w-4xl p-2"><DialogTitle className="sr-only">Foto ampliada</DialogTitle><div className="max-h-[85vh] overflow-auto"><img src={gallery[index]} alt={`${product.brand} ${product.model}`} className="w-full cursor-zoom-in object-contain" onClick={e => e.currentTarget.classList.toggle('scale-150')} style={{ transformOrigin: 'center', transition: 'transform .2s' }} /></div></DialogContent></Dialog>
  </main>;
}
