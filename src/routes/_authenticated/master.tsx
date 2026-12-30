import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery, useQueryClient, useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useState, type FormEvent } from 'react';
import {
  Plus,
  Store,
  ExternalLink,
  Pencil,
  Mail,
  Settings,
  Save,
  Blocks,
  Search,
  Copy,
  Check,
  MoreHorizontal,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { readModules, type ModuleConfig } from '@/lib/modules';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { accountQuery, masterStoresQuery } from '@/lib/store.queries';
import { updateMasterContact, setMasterAccess, sendMasterRecovery } from '@/lib/store.functions';
import { supabase } from '@/integrations/supabase/client';
import { pageMeta } from '@/lib/page-meta';
import { demoStore } from '@/lib/demo-store';
import { masterActionError } from '@/lib/master-errors';
import { cleanMoney, countries, countryDefaults, currencies, currencyCodes, type MoneySettings } from '@/lib/currency';
import { cleanSocials, socialLabels, socialNetworks, socialPlaceholders } from '@/lib/social-links';
import { PUBLISHED_STOREFRONT_ORIGIN, adminAccessUrl, publicStorefrontOrigin, storefrontSlug, storefrontUrl } from '@/lib/store-address';
import { storeVisitsQuery, StoreVisitSummary } from '@/components/store/StoreVisitsPanel';

export const Route = createFileRoute('/_authenticated/master')({
  head: () => pageMeta('Panel maestro', 'Registro, contactos y acceso de tiendas independientes.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(accountQuery),
  component: Master,
});

function Master() {
  const { data } = useSuspenseQuery(accountQuery);
  return data.isMaster ? (
    <MasterPanel />
  ) : (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="font-display text-3xl">Acceso restringido</h1>
      <Button asChild variant="link">
        <Link to="/perfil">Volver a mi perfil</Link>
      </Button>
    </main>
  );
}

// Helper to determine if a store is considered a Demo / Template showcase
function isDemoStore(s: { slug: string; legacy_samples?: boolean; name?: string }) {
  return (
    s.slug === demoStore.slug ||
    Boolean(s.legacy_samples) ||
    s.slug.includes('demo') ||
    (s.name ?? '').toLowerCase().includes('demo')
  );
}

function MasterPanel() {
  const { data } = useSuspenseQuery(masterStoresQuery);
  const visits = useQuery(storeVisitsQuery);
  const cache = useQueryClient();
  const updateContact = useServerFn(updateMasterContact);
  const updateAccess = useServerFn(setMasterAccess);
  const recovery = useServerFn(sendMasterRecovery);

  // Form states for creating a new store
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [type, setType] = useState('otro');
  const [socials, setSocials] = useState({ instagram: '', tiktok: '', facebook: '' });
  const [moneyForm, setMoneyForm] = useState<MoneySettings>({ ...countryDefaults('CL'), usdRate: '' });
  const slug = storefrontSlug(name, data.stores.map((s) => s.slug));

  // Search & filter states
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState<'clientes' | 'demos' | 'todas'>('clientes');
  const [statusFilter, setStatusFilter] = useState<'todas' | 'activas' | 'inactivas'>('todas');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Demo stores and featured selection
  const demoStores = data.stores.filter(isDemoStore);
  const [featuredDemoSlug, setFeaturedDemoSlug] = useState<string>(demoStore.slug);
  const currentFeaturedDemo =
    demoStores.find((s) => s.slug === featuredDemoSlug) ??
    demoStores[0] ?? {
      slug: demoStore.slug,
      name: demoStore.name,
      id: data.stores.find((s) => s.slug === demoStore.slug)?.id ?? '',
      store_type: 'calzado_usado',
    };

  // Edit states for existing stores
  const [mods, setMods] = useState<{
    storeId: string;
    name: string;
    type: string;
    modules: ModuleConfig;
  } | null>(null);
  const [editing, setEditing] = useState<{
    storeId: string;
    name: string;
    email: string;
    phone: string;
  } | null>(null);

  async function refresh() {
    await Promise.all([
      cache.invalidateQueries({ queryKey: ['master-stores'] }),
      cache.invalidateQueries({ queryKey: ['account'] }),
      cache.invalidateQueries({ queryKey: ['admin-store'] }),
      cache.invalidateQueries({ queryKey: ['catalog'] }),
    ]);
  }

  async function act(task: () => Promise<unknown>, message: string) {
    setBusy(true);
    try {
      await task();
      await refresh();
      toast.success(message);
    } catch (e) {
      toast.error(masterActionError(e));
    } finally {
      setBusy(false);
    }
  }

  async function create(e: FormEvent) {
    e.preventDefault();
    await act(async () => {
      const links = { ...cleanSocials(socials), ...cleanMoney(moneyForm) };
      const { data: storeId, error } = await supabase.rpc('provision_addressed_store', {
        store_name: name,
        store_slug: slug,
        admin_email: email.trim().toLowerCase(),
        contact_phone: phone,
        type_id: type,
        local_address: address,
      });
      if (error) throw error;
      {
        const saved = await supabase.from('stores').select('design').eq('id', storeId).single();
        const design = saved.data?.design && typeof saved.data.design === 'object' && !Array.isArray(saved.data.design) ? saved.data.design : {};
        const update = saved.error ? saved : await supabase.from('stores').update({ design: { ...design, ...links } }).eq('id', storeId);
        if (update.error) toast.error('La tienda se creó, pero no pudimos guardar su moneda y redes sociales. Agrégalas desde el panel de la tienda.');
      }
      setSocials({ instagram: '', tiktok: '', facebook: '' });
      setMoneyForm({ ...countryDefaults('CL'), usdRate: '' });
      setName('');
      setAddress('');
      setEmail('');
      setPhone('');
      setCreateOpen(false);
    }, 'Tienda creada. El administrador obtiene acceso al confirmar su cuenta.');
  }

  async function saveContact(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const contact = editing;
    await act(async () => {
      await updateContact({
        data: {
          storeId: contact.storeId,
          email: contact.email,
          phone: contact.phone,
        },
      });
      setEditing(null);
    }, 'Contacto actualizado');
  }

  function copyLink(storeSlug: string) {
    void navigator.clipboard.writeText(storefrontUrl(window.location.origin, storeSlug));
    setCopiedSlug(storeSlug);
    toast.success('Enlace de la tienda copiado');
    setTimeout(() => setCopiedSlug(null), 2000);
  }
  function copyAdminAccess(administrator?: string) {
    void navigator.clipboard.writeText(adminAccessUrl(window.location.origin));
    toast.success(
      administrator
        ? `Enlace de acceso copiado para ${administrator}`
        : 'Enlace de acceso para administradores copiado'
    );
  }
  const [publicOrigin, setPublicOrigin] = useState(PUBLISHED_STOREFRONT_ORIGIN);
  useEffect(() => {
    setPublicOrigin(publicStorefrontOrigin(window.location.origin));
  }, []);

  // Derived KPI metrics
  const totalStores = data.stores.length;
  const clientStores = data.stores.filter((s) => !isDemoStore(s));
  const activeStoresCount = data.stores.filter((s) => !s.admin_access_suspended).length;
  const demoStoresCount = demoStores.length;
  const totalOrders = (data as { totalOrders?: number }).totalOrders ?? 0;

  // Filtered store list by scope + status + search
  const filteredStores = data.stores.filter((s) => {
    const isDemo = isDemoStore(s);
    if (scope === 'clientes' && isDemo) return false;
    if (scope === 'demos' && !isDemo) return false;

    if (statusFilter === 'activas' && s.admin_access_suspended) return false;
    if (statusFilter === 'inactivas' && !s.admin_access_suspended) return false;

    const adminEmail = data.assignments.find((a) => a.store_id === s.id)?.email ?? '';
    const q = search.trim().toLowerCase();
    if (!q) return true;

    return (
      s.name.toLowerCase().includes(q) ||
      s.slug.toLowerCase().includes(q) ||
      adminEmail.toLowerCase().includes(q) ||
      s.whatsapp.includes(q)
    );
  });

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 md:px-8">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                  Panel maestro
                </h1>
                <Badge variant="secondary" className="text-[11px] font-semibold">
                  Operaciones SaaS
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Control central de tiendas, accesos de administradores y vitrinas demo.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={() => copyAdminAccess()}>
            <Copy className="h-4 w-4" />
            Enlace acceso tiendas
          </Button>
          <Button asChild variant="outline" size="sm" className="h-9">
            <Link to="/perfil">
              <User className="mr-1.5 h-4 w-4" />
              Mi perfil
            </Link>
          </Button>
          <Button onClick={() => setCreateOpen(true)} size="sm" className="h-9 gap-1.5 shadow-sm">
            <Plus className="h-4 w-4" />
            Nueva tienda
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Métricas de la plataforma">
        <Card className="border border-border/80 shadow-xs">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Tiendas Activas
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                {activeStoresCount}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                de {totalStores} registradas en el sistema
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/10 text-success">
              <Store className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/80 shadow-xs">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Vitrinas Demo
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                {demoStoresCount}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Plantillas activas de referencia
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-warning/10 text-warning">
              <Sparkles className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/80 shadow-xs">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Pedidos Totales
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                {totalOrders}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Procesados vía WhatsApp
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <ShoppingBag className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border/80 shadow-xs">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Estado del Sistema
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75"></span>
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success"></span>
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  Operativo
                </h2>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Supabase & RPCs en línea
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/10 text-success">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Official Demo Highlight Banner with Multi-Demo Switcher */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/25 bg-secondary/60 p-4 md:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Vitrina Demo Activa
              </span>
              <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                {demoStores.length > 1 ? `${demoStores.length} vitrinas listas` : 'Oficial'}
              </Badge>
            </div>

            <div className="flex items-center gap-2 mt-0.5">
              {demoStores.length > 1 ? (
                <div className="flex items-center gap-2">
                  <select
                    value={currentFeaturedDemo.slug}
                    onChange={(e) => setFeaturedDemoSlug(e.target.value)}
                    className="font-display text-lg font-semibold bg-transparent border-b border-dashed border-primary/40 focus:outline-none cursor-pointer pr-2 text-foreground"
                    aria-label="Seleccionar vitrina demo destacada"
                  >
                    {demoStores.map((d) => (
                      <option key={d.slug} value={d.slug} className="bg-popover text-foreground text-sm font-sans">
                        {d.name} ({data.types.find((t) => t.id === d.store_type)?.label ?? d.store_type})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <h2 className="font-display text-lg font-semibold text-foreground">{currentFeaturedDemo.name}</h2>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm" variant="outline" className="bg-background">
            <a href={storefrontUrl(publicOrigin, currentFeaturedDemo.slug)} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
              Ver Vitrina Demo
            </a>
          </Button>
          {currentFeaturedDemo.id && (
            <Button asChild size="sm">
              <Link to="/admin" search={{ storeId: currentFeaturedDemo.id }}>
                <Settings className="mr-1.5 h-3.5 w-3.5" />
                Administrar Demo
              </Link>
            </Button>
          )}
        </div>
      </section>

      {/* Scope Tabs (Clientes vs Demos vs Todas) & Search Toolbar */}
      <section className="mt-8 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Scope Selector: Clientes vs Demos vs Todas */}
          <Tabs
            value={scope}
            onValueChange={(v) => setScope(v as 'clientes' | 'demos' | 'todas')}
            className="w-full lg:w-auto"
          >
            <TabsList className="grid w-full grid-cols-3 lg:w-auto">
              <TabsTrigger value="clientes" className="gap-1.5">
                <Users className="h-4 w-4" />
                Clientes ({clientStores.length})
              </TabsTrigger>
              <TabsTrigger value="demos" className="gap-1.5">
                <Sparkles className="h-4 w-4" />
                Vitrinas Demo ({demoStores.length})
              </TabsTrigger>
              <TabsTrigger value="todas">
                Todas ({totalStores})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Secondary Filter (Activas / Inactivas) & Search Input */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 p-1 text-xs">
              <button
                type="button"
                onClick={() => setStatusFilter('todas')}
                className={`min-h-11 rounded-md px-3 py-2 font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${statusFilter === 'todas'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                Todas
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('activas')}
                className={`min-h-11 rounded-md px-3 py-2 font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${statusFilter === 'activas'
                  ? 'bg-background text-success shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                Activas
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('inactivas')}
                className={`min-h-11 rounded-md px-3 py-2 font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${statusFilter === 'inactivas'
                  ? 'bg-background text-warning shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                Inactivas
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, slug o email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-12 h-11 text-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                  aria-label="Limpiar búsqueda"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Professional Table */}
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="w-[32%] py-3.5 pl-6 font-semibold">Tienda</TableHead>
                <TableHead className="w-[28%] font-semibold">Contacto & WhatsApp</TableHead>
                <TableHead className="w-[16%] font-semibold">Tipo de tienda</TableHead>
                <TableHead className="w-[12%] font-semibold">Acceso</TableHead>
                <TableHead className="w-[12%] pr-6 text-right font-semibold">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStores.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                    No se encontraron tiendas en esta sección que coincidan con la búsqueda o filtro.
                  </TableCell>
                </TableRow>
              ) : (
                filteredStores.map((s) => {
                  const administrator =
                    data.assignments.find((a) => a.store_id === s.id)?.email ?? '';
                  const typeLabel =
                    data.types.find((t) => t.id === s.store_type)?.label ?? s.store_type;
                  const isDemo = isDemoStore(s);

                  return (
                    <TableRow key={s.id} className="transition-colors hover:bg-muted/30">
                      {/* Tienda Column */}
                      <TableCell className="py-4 pl-6 align-top">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-foreground">{s.name}</span>
                            {isDemo && (
                              <Badge
                                variant="outline"
                                className="border-warning/40 bg-warning/10 text-[10px] text-warning font-semibold"
                              >
                                {s.slug === demoStore.slug ? 'Demo Oficial' : 'Plantilla Demo'}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="font-mono">/tienda/{s.slug}</span>
                            <button
                              type="button"
                              onClick={() => copyLink(s.slug)}
                              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                              title="Copiar URL completa de la tienda"
                            >
                              {copiedSlug === s.slug ? (
                                <Check className="h-3 w-3 text-success" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                          {s.address && (
                            <p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">
                              📍 {s.address}
                            </p>
                          )}
                          {visits.isPending ? <p className="text-xs text-muted-foreground">Cargando visitas…</p> : visits.isError ? <Button variant="link" size="sm" onClick={() => void visits.refetch()}>Reintentar visitas</Button> : <StoreVisitSummary stats={visits.data.find(v => v.store_id === s.id)} />}
                        </div>
                      </TableCell>

                      {/* Contacto Column */}
                      <TableCell className="align-top">
                        <div className="space-y-1 text-sm">
                          <p className="font-medium text-foreground truncate max-w-xs">
                            {administrator || (
                              <span className="text-muted-foreground italic">Sin administrador</span>
                            )}
                          </p>
                          {s.whatsapp && (
                            <a
                              href={`https://wa.me/${s.whatsapp}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-whatsapp px-3 py-1.5 text-xs font-semibold text-on-whatsapp transition-colors hover:bg-whatsapp/90"
                              title="Abrir conversación de WhatsApp"
                            >
                              <WhatsAppIcon className="h-4 w-4" />
                              <span>+{s.whatsapp}</span>
                            </a>
                          )}
                        </div>
                      </TableCell>

                      {/* Tipo de Tienda Column */}
                      <TableCell className="align-top">
                        <div className="space-y-1">
                          <Badge variant="secondary" className="font-normal capitalize text-xs">
                            {typeLabel}
                          </Badge>
                          <div className="text-[11px] text-muted-foreground">
                            {Object.values(readModules(s.modules)).filter((m) => m?.enabled).length}{' '}
                            módulos activos
                          </div>
                        </div>
                      </TableCell>

                      {/* Acceso Switch Column */}
                      <TableCell className="align-top">
                        <div className="flex items-center gap-2">
                          <Switch
                            aria-label={`Acceso administrador ${s.name}`}
                            checked={!s.admin_access_suspended}
                            disabled={busy}
                            className="data-[state=checked]:bg-success focus-visible:ring-ring"
                            onCheckedChange={(active) => {
                              if (
                                !active &&
                                !window.confirm(
                                  `¿Suspender el acceso del administrador de ${s.name}? El catálogo público seguirá disponible.`
                                )
                              )
                                return;
                              void act(
                                () => updateAccess({ data: { storeId: s.id, suspended: !active } }),
                                active ? 'Acceso activado' : 'Acceso suspendido'
                              );
                            }}
                          />
                          <span
                            className={`text-xs font-semibold ${!s.admin_access_suspended
                              ? 'text-success'
                              : 'text-warning'
                              }`}
                          >
                            {!s.admin_access_suspended ? 'Activo' : 'Suspendido'}
                          </span>
                        </div>
                      </TableCell>

                      {/* Acciones Column */}
                      <TableCell className="pr-6 text-right align-top">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button asChild size="sm" className="gap-1 shadow-xs">
                            <Link to="/admin" search={{ storeId: s.id }}>
                              <Settings className="h-3.5 w-3.5" />
                              <span className="hidden lg:inline">Administrar</span>
                            </Link>
                          </Button>

                          <Button
                            asChild
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            title="Ver tienda online en pestaña nueva"
                          >
                            <a
                              href={storefrontUrl(publicOrigin, s.slug)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </Button>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                title="Más opciones"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem
                                onClick={() =>
                                  setMods({
                                    storeId: s.id,
                                    name: s.name,
                                    type: s.store_type,
                                    modules: readModules(s.modules),
                                  })
                                }
                              >
                                <Blocks className="mr-2 h-4 w-4" />
                                <span>Módulos</span>
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() =>
                                  setEditing({
                                    storeId: s.id,
                                    name: s.name,
                                    email: administrator,
                                    phone: s.whatsapp,
                                  })
                                }
                              >
                                <Pencil className="mr-2 h-4 w-4" />
                                <span>Editar contacto</span>
                              </DropdownMenuItem>

                              <DropdownMenuSeparator />

                              <DropdownMenuItem
                                onClick={() => copyAdminAccess(administrator)}
                              >
                                <Copy className="mr-2 h-4 w-4" />
                                <span>Copiar acceso admin</span>
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                disabled={busy || !administrator}
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      `¿Enviar un enlace para restablecer la contraseña a ${administrator}?`
                                    )
                                  )
                                    void act(
                                      () => recovery({ data: { storeId: s.id } }),
                                      'Solicitud enviada. Si la cuenta existe, recibirá el enlace por correo.'
                                    );
                                }}
                              >
                                <Mail className="mr-2 h-4 w-4" />
                                <span>Restablecer clave</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Drawer Lateral / Sheet para 'Registrar Tienda' */}
      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <div className="flex items-center gap-2 text-primary">
              <Store className="h-5 w-5" />
              <SheetTitle>Registrar nueva tienda</SheetTitle>
            </div>
            <SheetDescription>
              Aprovisiona una nueva tienda independiente. Se generará automáticamente el enlace permanente.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={create} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Nombre de la tienda</label>
              <Input
                required
                maxLength={120}
                placeholder="Ej. Tienda Urbana"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Enlace permanente (Slug autogenerado)
              </label>
              <div className="relative">
                <Input
                  readOnly
                  className="bg-muted font-mono text-sm"
                  value={name.trim() ? storefrontUrl(publicOrigin, slug) : `${publicOrigin}/tienda/...`}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Se calcula en tiempo real a partir del nombre y garantiza ser único.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Dirección del local (Opcional)
              </label>
              <Input
                maxLength={500}
                autoComplete="street-address"
                placeholder="Ej.: Av. Providencia 1234, Local 5, Santiago"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-foreground">País y moneda</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                <select aria-label="País de la tienda" className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm" value={moneyForm.country} onChange={(e) => setMoneyForm({ ...moneyForm, ...countryDefaults(e.target.value) })}>
                  {countries.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
                <select aria-label="Moneda principal" className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm" value={moneyForm.currency} onChange={(e) => setMoneyForm({ ...moneyForm, currency: e.target.value })}>
                  {currencyCodes.map((code) => <option key={code} value={code}>{currencies[code].label}</option>)}
                </select>
              </div>
              {moneyForm.currency !== 'USD' && (
                <div className="grid items-center gap-2 sm:grid-cols-2">
                  <label className="flex min-h-11 items-center gap-2 text-sm text-foreground">
                    <Switch checked={moneyForm.usdReference === 'si'} onCheckedChange={(on) => setMoneyForm({ ...moneyForm, usdReference: on ? 'si' : 'no' })} />
                    Mostrar referencia en USD
                  </label>
                  <Input inputMode="decimal" maxLength={20} aria-label="Tasa de cambio manual" placeholder={`Tasa: ${moneyForm.currency} por 1 USD (opcional)`} value={moneyForm.usdRate} onChange={(e) => setMoneyForm({ ...moneyForm, usdRate: e.target.value })} />
                </div>
              )}
            </fieldset>

            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium text-foreground">Redes sociales (Opcional)</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {socialNetworks.map((network) => (
                  <Input
                    key={network}
                    maxLength={200}
                    autoCapitalize="none"
                    aria-label={`${socialLabels[network]} de la tienda`}
                    placeholder={socialPlaceholders[network]}
                    value={socials[network]}
                    onChange={(e) => setSocials({ ...socials, [network]: e.target.value })}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">Usuario con @ o enlace del perfil.</p>
            </fieldset>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Correo del administrador
              </label>
              <Input
                required
                type="email"
                placeholder="admin@mitienda.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                El usuario obtendrá acceso automático a la tienda al confirmar su cuenta.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                WhatsApp de ventas (con código de país)
              </label>
              <Input
                required
                pattern="[0-9]{8,15}"
                placeholder="Ej. 56912345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-foreground">Modelo de tienda
                <select aria-label="Modelo de tienda" className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" value={type === 'servicio' ? 'servicio' : 'productos'} onChange={e => setType(e.target.value === 'servicio' ? 'servicio' : 'calzado_usado')}>
                  <option value="productos">Productos</option><option value="servicio">Servicio</option>
                </select>
              </label>
              <label className="text-sm font-medium text-foreground">Tipo de tienda & plantilla</label>
              <select
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {data.types.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
              <span className="block text-xs text-muted-foreground">
                Módulos iniciales:{' '}
                {data.modules
                  .filter((m) => readModules(data.types.find((t) => t.id === type)?.modules)[m.id]?.enabled)
                  .map((m) => m.label)
                  .join(', ') || 'ningún módulo'}
              </span>
            </div>

            <div className="pt-4">
              <Button disabled={busy} className="w-full gap-2">
                <Plus className="h-4 w-4" />
                {busy ? 'Creando tienda…' : 'Crear tienda'}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Modal 'Editar Contacto' */}
      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open && !busy) setEditing(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contacto · {editing?.name}</DialogTitle>
            <DialogDescription>
              Al cambiar el correo, el administrador anterior pierde acceso a esta tienda. El nuevo
              debe tener una cuenta confirmada. El WhatsApp se usará para los pedidos.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <form onSubmit={saveContact} className="space-y-4">
              <label className="block space-y-1.5 text-sm font-medium">
                <span>Correo del administrador</span>
                <Input
                  type="email"
                  required
                  maxLength={254}
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                <span>WhatsApp (código de país y número)</span>
                <Input
                  required
                  pattern="[0-9]{8,15}"
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                />
              </label>
              <Button disabled={busy} className="w-full gap-2">
                <Save className="h-4 w-4" />
                Guardar contacto
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal 'Módulos' */}
      <Dialog
        open={Boolean(mods)}
        onOpenChange={(open) => {
          if (!open && !busy) setMods(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Blocks className="h-5 w-5 text-primary" />
              <DialogTitle>Módulos · {mods?.name}</DialogTitle>
            </div>
            <DialogDescription>
              Activa o desactiva funcionalidades para esta tienda. El emprendedor solo verá los módulos
              habilitados.
            </DialogDescription>
          </DialogHeader>

          {mods && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">Modelo de tienda
                  <select aria-label="Modelo de tienda" className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-sm" value={mods.type === 'servicio' ? 'servicio' : 'productos'} onChange={e => {
                    const type = e.target.value === 'servicio' ? 'servicio' : 'calzado_usado';
                    setMods({ ...mods, type, modules: readModules(data.types.find(t => t.id === type)?.modules) });
                  }}><option value="productos">Productos</option><option value="servicio">Servicio</option></select>
                </label>
                <label className="text-sm font-medium text-foreground">Plantilla / Tipo de tienda</label>
                <select
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={mods.type}
                  onChange={(e) => {
                    const t = data.types.find((x) => x.id === e.target.value);
                    setMods({
                      ...mods,
                      type: e.target.value,
                      modules: readModules(t?.modules),
                    });
                  }}
                >
                  {data.types.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">
                  Cambiar el tipo aplicará los módulos por defecto de esa categoría.
                </p>
              </div>

              <div className="divide-y divide-border border-y border-border">
                {data.modules.map((m) => (
                  <label key={m.id} className="flex items-center justify-between gap-4 py-3 cursor-pointer">
                    <span className="space-y-0.5">
                      <span className="block text-sm font-medium text-foreground">{m.label}</span>
                      <span className="block text-xs text-muted-foreground">{m.description}</span>
                    </span>
                    <Switch
                      aria-label={`Módulo ${m.label}`}
                      checked={Boolean(mods.modules[m.id]?.enabled)}
                      onCheckedChange={(on) =>
                        setMods({
                          ...mods,
                          modules: {
                            ...mods.modules,
                            [m.id]: { ...mods.modules[m.id], enabled: on },
                          },
                        })
                      }
                    />
                  </label>
                ))}
              </div>

              <Button
                className="w-full gap-2"
                disabled={busy}
                onClick={() => {
                  const m = mods;
                  void act(async () => {
                    const { error } = await supabase.rpc('master_set_store_modules', {
                      target: m.storeId,
                      type_id: m.type,
                      module_config: m.modules,
                    });
                    if (error) throw error;
                    setMods(null);
                  }, 'Módulos actualizados');
                }}
              >
                <Save className="h-4 w-4" />
                Guardar módulos
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
