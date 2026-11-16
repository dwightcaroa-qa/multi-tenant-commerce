import { useSuspenseQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { tenantCatalogQuery } from '@/lib/store.queries';
import { formatCLP } from '@/lib/products';
import { useOrder } from '@/components/store/OrderDialog';
import { designStyle } from '@/lib/design';

export function ProductPage({ id, slug = 'segundo-paso' }: { id: string; slug?: string }) {
  const { data } = useSuspenseQuery(tenantCatalogQuery(slug));
  const product = data.products.find(p => p.id === id);
  return <main style={designStyle(data.design)} className="mx-auto min-h-screen max-w-5xl px-5 py-8">
    <Button asChild variant="outline"><a href={`/tienda/${slug}`}>Volver a la tienda</a></Button>
    {product ? <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
      <img src={product.image} alt={`${product.brand} ${product.model}`} className="aspect-square w-full rounded-md object-cover" />
      <div><p className="text-muted-foreground">{product.brand}</p><h1 className="mt-2 font-display text-3xl">{product.model}</h1><p className="mt-6">{product.size}</p><p className="mt-2 text-muted-foreground">{product.condition}</p><p className="mt-6 text-2xl font-semibold">{formatCLP(product.price)}</p><Button disabled={!data.store.whatsapp || (product.stock ?? 0) - (product.reserved ?? 0) < 1} className="mt-8" size="lg" onClick={() => useOrder.getState().show({ storeId: data.store.id, phone: data.store.whatsapp, slug, lines: [{ product, qty: 1 }] })}>{(product.stock ?? 0) - (product.reserved ?? 0) < 1 ? 'Reservado' : 'Comprar por WhatsApp'}</Button></div>
    </div> : <h1 className="mt-12 font-display text-3xl">Producto no disponible</h1>}
  </main>;
}