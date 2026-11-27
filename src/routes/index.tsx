import { createFileRoute } from '@tanstack/react-router';
import { StoreDirectory } from '@/components/store/StoreDirectory';
import { storeDirectoryQuery } from '@/lib/store.queries';
import { pageMeta } from '@/lib/page-meta';
import { StoreLoadError } from '@/components/store/StoreRouteFeedback';

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeDirectoryQuery),
  head: () => pageMeta('Clickshop · Tiendas', 'Descubre cada tienda y su catálogo con su propio enlace.'),
  component: () => <main className="min-h-screen overflow-x-hidden bg-background text-foreground"><StoreDirectory /></main>,
  errorComponent: StoreLoadError,
});
