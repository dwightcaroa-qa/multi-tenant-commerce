import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { catalogQuery } from '@/lib/store.queries';
import { mergeCatalog } from '@/lib/catalog';
import { formatCLP, type Product } from '@/lib/products';
import { whatsappOrder } from '@/lib/whatsapp';
import { useOrder } from '@/components/store/OrderDialog';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/producto/$id')({
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQuery);
    const product = mergeCatalog(catalog.products as Product[]).find(p => p.id === params.id);
    return { title: product ? `${product.brand} ${product.model}` : 'Producto no disponible', description: product ? `Talla ${product.size} · ${product.condition} · ${formatCLP(product.price)}` : 'Calzado de segunda mano seleccionado.' };
  },
  head: ({ loaderData }) => pageMeta(loaderData?.title ?? 'Producto', loaderData?.description ?? 'Calzado de Segundo Paso.'),
  component: ProductPage,
});
function ProductPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(catalogQuery);
  const product = mergeCatalog(data.products as Product[]).find(p => p.id === id);
  return <main className="mx-auto min-h-screen max-w-5xl px-5 py-8">
    <Button asChild variant="outline"><Link to="/">Volver a la tienda</Link></Button>
    {product ? <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
      <img src={product.image} alt={`${product.brand} ${product.model}`} className="aspect-square w-full rounded-md object-cover" />
      <div><p className="text-muted-foreground">{product.brand}</p><h1 className="mt-2 font-display text-3xl">{product.model}</h1><p className="mt-6">Talla {product.size}</p><p className="mt-2 text-muted-foreground">{product.condition}</p><p className="mt-6 text-2xl font-semibold">{formatCLP(product.price)}</p><Button className="mt-8" size="lg" onClick={() => useOrder.getState().show(whatsappOrder([{ product, qty: 1 }], window.location.origin))}>Comprar por WhatsApp</Button></div>
    </div> : <h1 className="mt-12 font-display text-3xl">Producto no disponible</h1>}
  </main>;
}