import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ShopeeclikHeader } from '@/components/landing/ShopeeclikHeader';
import { ShopeeclikFooter } from '@/components/landing/ShopeeclikFooter';
import { StoreDirectory } from '@/components/store/StoreDirectory';
import { StoreLoadError } from '@/components/store/StoreRouteFeedback';
import { pageMeta } from '@/lib/page-meta';
import { storeDirectoryQuery } from '@/lib/store.queries';

export const Route = createFileRoute('/directorio')({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeDirectoryQuery),
  head: () =>
    pageMeta(
      'Tiendas disponibles · Directorio',
      'Explora las tiendas activas en Shopeeclik, busca por nombre y entra directo a su catálogo online.',
      'Shopeeclik',
    ),
  component: DirectoryPage,
  errorComponent: StoreLoadError,
});

function DirectoryPage() {
  const { data } = useSuspenseQuery(storeDirectoryQuery);
  return (
    <div className="flex min-h-screen flex-col bg-background font-brand text-foreground">
      <ShopeeclikHeader active="directorio" />
      <main className="flex-1 overflow-x-hidden">
        <StoreDirectory />
      </main>
      <ShopeeclikFooter stores={data.stores} />
    </div>
  );
}