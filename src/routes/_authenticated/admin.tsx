import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { accountQuery } from '@/lib/store.queries';
import { TenantAdmin } from '@/components/store/TenantAdmin';
import { pageMeta } from '@/lib/page-meta';
import { z } from 'zod';

export const Route = createFileRoute('/_authenticated/admin')({
  validateSearch: z.object({ storeId: z.string().uuid().optional() }),
  head: () => pageMeta('Administrar tienda', 'Productos, inventario, ventas y marca de tu tienda.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(accountQuery),
  component: Admin,
  errorComponent: ({ reset }) => { const router = useRouter(); return <main className="mx-auto max-w-xl px-4 py-16 text-center"><h1 className="font-display text-2xl">No se pudo cargar tu tienda</h1><p className="mt-3 text-muted-foreground">Revisa tu conexión e inténtalo de nuevo.</p><Button className="mt-6" onClick={() => { reset(); void router.invalidate(); }}>Reintentar</Button></main>; },
});
function Admin() {
  const { data } = useSuspenseQuery(accountQuery);
  const { storeId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const selected = storeId ?? data.stores[0]?.id ?? '';
  const store = data.stores.find(s => s.id === selected);
  return <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 md:px-8"><div className="flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/perfil">Mi perfil</Link></Button>{store && <Button asChild variant="outline"><a href={`/tienda/${store.slug}`}>Ver tienda</a></Button>}{data.isMaster && <Button asChild variant="outline"><Link to="/master">Panel maestro</Link></Button>}</div><h1 className="mt-10 break-words font-display text-3xl">{store?.name ?? 'Administrar tienda'}</h1>{data.stores.length>1&&<label className="mt-5 block"><span>Tienda</span><select className="ml-3 rounded-md border border-input bg-background p-2" value={selected} onChange={e=>void navigate({search:{storeId:e.target.value}})}>{data.stores.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>}{store ? <TenantAdmin key={store.id} storeId={store.id} /> : <p className="mt-8 text-muted-foreground">Tu cuenta no tiene una tienda activa asignada.</p>}</main>;
}
