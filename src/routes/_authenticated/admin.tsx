import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { accountQuery } from "@/lib/store.queries";
import { TenantAdmin } from "@/components/store/TenantAdmin";
import { pageMeta } from "@/lib/page-meta";
import { z } from "zod";

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: z.object({ storeId: z.string().uuid().optional() }),
  head: () => pageMeta("Administrar tienda", "Productos, inventario, ventas y marca de tu tienda."),
  loader: ({ context }) => context.queryClient.ensureQueryData(accountQuery),
  component: Admin,
  errorComponent: AdminLoadError,
});

function AdminLoadError({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl">No se pudo cargar tu tienda</h1>
      <p className="mt-3 text-muted-foreground">Revisa tu conexión e inténtalo de nuevo.</p>
      <Button
        className="mt-6"
        onClick={() => {
          reset();
          void router.invalidate();
        }}
      >
        Reintentar
      </Button>
    </main>
  );
}
function Admin() {
  const { data } = useSuspenseQuery(accountQuery);
  const { storeId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const selected = storeId ?? data.stores[0]?.id ?? "";
  const store = data.stores.find((s) => s.id === selected);
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div>
              <p className="font-brand text-lg font-extrabold tracking-tight text-brand-indigo">
                Shopeeclik
              </p>
              <p className="text-sm font-medium text-muted-foreground">Panel de administración</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/perfil">Mi perfil</Link>
            </Button>
            {data.isMaster && (
              <Button asChild variant="outline">
                <Link to="/master">Panel maestro</Link>
              </Button>
            )}
          </div>
        </header>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">Tu espacio de trabajo</p>
            <h1 className="mt-1 break-words font-brand text-3xl font-bold text-foreground">
              {store?.name ?? "Administrar tienda"}
            </h1>
          </div>
          <label className="min-w-52 space-y-1 text-sm font-medium text-muted-foreground">
            <span>Seleccionar tienda</span>
            <select
              className="h-11 w-full rounded-md border border-input bg-card px-3 text-foreground shadow-sm disabled:bg-muted"
              value={selected}
              disabled={data.stores.length < 2}
              onChange={(event) => void navigate({ search: { storeId: event.target.value } })}
            >
              {data.stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {store ? (
          <TenantAdmin key={store.id} storeId={store.id} />
        ) : (
          <p className="mt-8 rounded-2xl border border-border bg-card p-8 text-muted-foreground">
            Tu cuenta no tiene una tienda activa asignada.
          </p>
        )}
      </div>
    </main>
  );
}
