import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ShopeeclikHeader } from '@/components/landing/ShopeeclikHeader';
import { HeroSection } from '@/components/landing/HeroSection';
import { FeaturedProductsSection, HowItWorksSection, MetricsStrip, SetupBanner } from '@/components/landing/LandingSections';
import { ShopeeclikFooter } from '@/components/landing/ShopeeclikFooter';
import { StoreDirectory } from '@/components/store/StoreDirectory';
import { storeDirectoryQuery } from '@/lib/store.queries';
import { pageMeta } from '@/lib/page-meta';
import { StoreLoadError } from '@/components/store/StoreRouteFeedback';

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeDirectoryQuery),
  head: () =>
    pageMeta(
      'Tu tienda online y ventas por WhatsApp',
      'Crea tu tienda online y vende directo por WhatsApp sin comisiones. Explora el directorio de tiendas activas y la vitrina demo en vivo.',
      'Shopeeclik',
      'https://shopeeclik.lovable.app/og-image.png',
    ),
  component: LandingPage,
  errorComponent: StoreLoadError,
});

function LandingPage() {
  const { data } = useSuspenseQuery(storeDirectoryQuery);
  return (
    <div className="flex min-h-screen flex-col bg-background font-brand text-foreground">
      <ShopeeclikHeader active="inicio" />
      <main className="flex-1 overflow-x-hidden">
        <HeroSection stores={data.stores} demoProduct={data.demoProduct} />
        <MetricsStrip storeCount={data.stores.length} productCount={data.totalProducts} />
        <StoreDirectory embedded />
        <FeaturedProductsSection products={data.featuredProducts} />
        <HowItWorksSection />
        <SetupBanner />
      </main>
      <ShopeeclikFooter stores={data.stores} />
    </div>
  );
}
