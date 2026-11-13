import { createFileRoute } from '@tanstack/react-router';
import { Storefront } from '@/components/store/Storefront';
import { tenantCatalogQuery } from '@/lib/store.queries';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/tienda/$slug/')({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(tenantCatalogQuery(params.slug)),
  head: ({ loaderData }) => pageMeta(loaderData?.store.name ?? 'Tienda', loaderData?.design.subtitle || loaderData?.design.heroText || 'Catálogo y pedidos de la tienda.', loaderData?.store.name),
  component: () => <Storefront slug={Route.useParams().slug} />,
});
