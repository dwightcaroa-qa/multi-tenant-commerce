import { createFileRoute } from '@tanstack/react-router';
import { ProductPage } from '@/components/store/ProductPage';
import { tenantCatalogQuery } from '@/lib/store.queries';
import { pageMeta } from '@/lib/page-meta';
import { formatMoney, storeMoney } from '@/lib/currency';
import { StoreLoadError, StoreNotFound } from '@/components/store/StoreRouteFeedback';
export const Route = createFileRoute('/tienda/$slug/producto/$id')({
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData(tenantCatalogQuery(params.slug));
    const product = catalog.products.find(p => p.id === params.id);
    return { name: catalog.store.name, title: product?.model ?? 'Producto no disponible', description: product ? `${product.brand} · ${formatMoney(product.price, storeMoney(catalog.design))}` : 'Consulta el catálogo de la tienda.', image: product?.image };
  },
  head: ({ loaderData }) => pageMeta(loaderData?.title ?? 'Producto', loaderData?.description ?? 'Catálogo de productos.', loaderData?.name, loaderData?.image),
  component: () => <ProductPage key={`${Route.useParams().slug}/${Route.useParams().id}`} id={Route.useParams().id} slug={Route.useParams().slug} />,
  errorComponent: StoreLoadError,
  notFoundComponent: StoreNotFound,
});
