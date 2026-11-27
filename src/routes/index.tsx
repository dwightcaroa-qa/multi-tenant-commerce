import { createFileRoute } from '@tanstack/react-router';
import { Landing } from '@/components/landing/Landing';
import { catalogQuery } from '@/lib/store.queries';
import { pageMeta } from '@/lib/page-meta';
import { StoreLoadError, StoreNotFound } from '@/components/store/StoreRouteFeedback';

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => pageMeta('Clickshop · Tiendas', 'Descubre tiendas y haz tu pedido directo por WhatsApp.'),
  component: Landing,
  errorComponent: StoreLoadError,
  notFoundComponent: StoreNotFound,
});
