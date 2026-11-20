import { createFileRoute } from '@tanstack/react-router';
import { Storefront } from '@/components/store/Storefront';
import { tenantCatalogQuery } from '@/lib/store.queries';
import { pageMeta } from '@/lib/page-meta';
import { StoreLoadError, StoreNotFound } from '@/components/store/StoreRouteFeedback';

export const Route = createFileRoute('/tienda/$slug/')({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(tenantCatalogQuery(params.slug)),
  head: ({ loaderData }) => pageMeta(loaderData?.store.name ?? 'Tienda', loaderData?.design.subtitle || loaderData?.design.heroText || 'Catálogo y pedidos de la tienda.', loaderData?.store.name, loaderData?.design.heroImage),
  component: () => <Storefront key={Route.useParams().slug} slug={Route.useParams().slug} />,
  errorComponent: StoreLoadError,
  notFoundComponent: StoreNotFound,
});
