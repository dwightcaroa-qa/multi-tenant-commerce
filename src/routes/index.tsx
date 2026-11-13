import { createFileRoute } from '@tanstack/react-router';
import { Storefront } from '@/components/store/Storefront';
import { catalogQuery } from '@/lib/store.queries';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: ({ loaderData }) => pageMeta(loaderData?.store.name ?? 'Tienda', loaderData?.design.subtitle || loaderData?.design.heroText || 'Catálogo y pedidos de la tienda.', loaderData?.store.name),
  component: Storefront,
});
