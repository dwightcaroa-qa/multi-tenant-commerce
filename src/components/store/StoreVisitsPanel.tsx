import { queryOptions, useQuery } from '@tanstack/react-query';
import { Eye, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getStoreVisitStats } from '@/lib/store-visits.functions';

export const storeVisitsQuery = queryOptions({
  queryKey: ['store-visits'],
  queryFn: () => getStoreVisitStats(),
  staleTime: 15000,
  refetchInterval: 60000,
});

export type VisitStats = Awaited<ReturnType<typeof getStoreVisitStats>>[number];
const number = (value: number) => value.toLocaleString('es-CL');

export function StoreVisitSummary({ stats }: { stats: VisitStats | undefined }) {
  return <div className="space-y-1 text-xs text-muted-foreground">
    <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground"><Eye className="h-4 w-4 text-primary" />{number(stats?.total ?? 0)} visitas</p>
    <p>Hoy: {number(stats?.today ?? 0)}</p>
    <p>7 días: {number(stats?.week ?? 0)} · 30 días: {number(stats?.month ?? 0)}</p>
  </div>;
}

export function StoreVisitsPanel({ storeId }: { storeId: string }) {
  const query = useQuery(storeVisitsQuery);
  const stats = query.data?.find(s => s.store_id === storeId);
  const metrics = [
    ['Hoy', stats?.today ?? 0], ['Últimos 7 días', stats?.week ?? 0],
    ['Últimos 30 días', stats?.month ?? 0], ['Total acumulado', stats?.total ?? 0],
  ] as const;
  return <section aria-label="Visitas a tu tienda" className="mt-6 border-y border-border py-5">
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground"><Eye className="h-5 w-5 text-primary" />Visitas a tu tienda</h2>
      <Button variant="ghost" size="icon" aria-label="Actualizar visitas" title="Actualizar visitas" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw className={`h-4 w-4 ${query.isFetching ? 'motion-safe:animate-spin' : ''}`} /></Button>
    </div>
    {query.isError ? <p role="alert" className="mt-3 text-sm text-destructive">No se pudieron cargar las visitas. Intenta actualizar.</p> :
      <dl className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-4">{metrics.map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{query.isPending ? '—' : number(value)}</dd></div>)}</dl>}
    <p className="mt-4 text-xs text-muted-foreground">Visitas desde la activación del contador. Recargar o abrir productos dentro de 30 minutos cuenta como una visita; no son personas únicas. Horario de Chile.</p>
  </section>;
}