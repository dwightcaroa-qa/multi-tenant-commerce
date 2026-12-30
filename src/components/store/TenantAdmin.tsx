import {
  useEffect,
  useMemo,
  useState,
  type DragEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Camera,
  ImagePlus,
  LayoutGrid,
  Package,
  Palette,
  Pencil,
  Plus,
  Save,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from "lucide-react";
import { OrdersPanel } from "./OrdersPanel";
import { StoreLink } from "./StoreLink";
import { StoreVisitsPanel } from './StoreVisitsPanel';
import { ServiceAdmin } from './ServiceAdmin';
import { AttributesEditor, PhotosEditor, VariantsEditor, type GalleryItem } from "./ProductExtras";
import { variantsOf, type Variant } from "@/lib/variants";
import { isModuleOn, readModules, productStatuses, conditions } from "@/lib/modules";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { adminStoreQuery } from "@/lib/store.queries";
import { products as samples, type Product } from "@/lib/products";
import { cleanMoney, countries, countryDefaults, currencies, currencyCodes, formatMoney, priceFromInput, priceStep, priceToInput, storeMoney } from "@/lib/currency";
import {
  pruneSelectedIds,
  toggleAllVisibleIds,
  toggleSelectedId,
  visibleSelectedIds,
} from "@/lib/product-selection";
import { categoryLabel } from "@/lib/category-label";
import { productSchema } from "@/lib/store.schemas";
import { uploadImage } from "@/lib/image-upload";
import { cleanSocials, socialLabels, socialNetworks, socialPlaceholders } from "@/lib/social-links";
import { bodyFonts, displayFonts, tenantDesign, designStyle, type Design } from "@/lib/design";

type AdminTab = "catalog" | "design" | "orders" | "inventory" | "services";

const palettes = [
  { name: "Terracota", primary: "#c4612f", secondary: "#f0e5dc" },
  { name: "Bosque", primary: "#176b63", secondary: "#e5f0ec" },
  { name: "Medianoche", primary: "#3b4a78", secondary: "#e8eaf3" },
  { name: "Rosa", primary: "#b34d72", secondary: "#f7e8ee" },
];

function SectionCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

function UploadTile({
  title,
  description,
  preview,
  accept = "image/jpeg,image/png,image/webp",
  onFile,
}: {
  title: string;
  description: string;
  preview?: string | null;
  accept?: string;
  onFile: (file: File) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const acceptFile = (file?: File) => {
    if (file) onFile(file);
  };
  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    acceptFile(event.dataTransfer.files[0]);
  };

  return (
    <label
      className={`group relative flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed p-4 text-center transition ${dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      {preview ? (
        <img
          src={preview}
          alt={`${title} actual`}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
      {preview ? (
        <div className="absolute inset-0 bg-slate-950/35 transition group-hover:bg-slate-950/50" />
      ) : null}
      <span
        className={`relative z-10 flex flex-col items-center gap-2 ${preview ? "text-white" : "text-muted-foreground"}`}
      >
        {preview ? <Camera className="h-6 w-6" /> : <Upload className="h-6 w-6 text-primary" />}
        <span className="font-semibold">{preview ? `Cambiar ${title.toLowerCase()}` : title}</span>
        <span className="text-xs opacity-85">{description}</span>
      </span>
      <input
        type="file"
        accept={accept}
        className="sr-only"
        aria-label={title}
        onChange={(event) => {
          acceptFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </label>
  );
}

export function TenantAdmin({ storeId }: { storeId: string }) {
  const { data } = useSuspenseQuery(adminStoreQuery(storeId));
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<AdminTab>(data.store.store_type === 'servicio' ? 'services' : 'catalog');
  const [design, setDesign] = useState(() =>
    tenantDesign(data.store.design, data.store.name, data.store.legacy_samples),
  );
  const money = storeMoney(data.store.design);
  const [phone, setPhone] = useState(data.store.whatsapp);
  const [hero, setHero] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [heroPreview, setHeroPreview] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [hideSold, setHideSold] = useState(false);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [attrs, setAttrs] = useState<Record<string, string>>({});
  const [fieldName, setFieldName] = useState("");
  const [productImageUrls, setProductImageUrls] = useState<Record<string, string>>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const variantsOn = isModuleOn(data.store.modules, "variantes");
  const photosOn = isModuleOn(data.store.modules, "fotos");
  const attrsOn = isModuleOn(data.store.modules, "atributos");
  const axes = readModules(data.store.modules)["variantes"]?.axes ?? [];
  const productFields = Array.isArray(data.store.product_fields)
    ? (data.store.product_fields as string[])
    : [];
  const unique = isModuleOn(data.store.modules, "piezas_unicas");
  const active = data.modules.filter((m) => isModuleOn(data.store.modules, m.id));
  const shown = data.products.filter((p) => !(unique && hideSold && p.status === "vendido"));
  const shownIds = shown.map((p) => p.id);
  const selectedVisible = visibleSelectedIds(selectedIds, shownIds);
  const allShownSelected = shownIds.length > 0 && selectedVisible.length === shownIds.length;

  useEffect(() => {
    let active = true;
    const loadPrivatePreviews = async () => {
      const [logo, banner] = await Promise.all([
        data.store.logo_path
          ? supabase.storage.from("store-images").createSignedUrl(data.store.logo_path, 300)
          : Promise.resolve({ data: null, error: null }),
        design.heroImage && !design.heroImage.startsWith("http")
          ? supabase.storage.from("store-images").createSignedUrl(design.heroImage, 300)
          : Promise.resolve({ data: null, error: null }),
      ]);
      if (!active) return;
      if (logo.error) toast.error("No se pudo cargar el logo de la tienda.");
      if (banner.error) toast.error("No se pudo cargar la portada de la tienda.");
      setLogoPreview(logo.data?.signedUrl ?? "");
      setHeroPreview(
        banner.data?.signedUrl ?? (design.heroImage.startsWith("http") ? design.heroImage : ""),
      );
    };
    void loadPrivatePreviews();
    return () => {
      active = false;
    };
  }, [data.store.logo_path, design.heroImage]);

  useEffect(() => {
    let active = true;
    const loadProductPreviews = async () => {
      const paths = [
        ...new Set(
          data.products.flatMap((p) => {
            const path = p.image;
            if (!path) return [];
            if (path.startsWith("/") || path.startsWith("http")) return [];
            return [path];
          }),
        ),
      ];
      const signed = paths.length
        ? await supabase.storage.from("store-images").createSignedUrls(paths, 300)
        : { data: [], error: null };
      if (!active) return;
      if (signed.error) {
        toast.error("No se pudieron cargar las fotos del catálogo.");
        return;
      }
      const urls = new Map(
        (signed.data ?? []).flatMap((item) =>
          item.signedUrl && item.path ? [[item.path, item.signedUrl] as const] : [],
        ),
      );
      setProductImageUrls(
        Object.fromEntries(
          data.products.flatMap((p) => {
            if (p.image?.startsWith("/") || p.image?.startsWith("http")) return [[p.id, p.image]];
            const url = p.image ? urls.get(p.image) : undefined;
            if (url) return [[p.id, url]];
            const sample = data.store.legacy_samples
              ? samples.find((item) => item.id === p.id)
              : undefined;
            return sample ? [[p.id, sample.image]] : [];
          }),
        ),
      );
    };
    void loadProductPreviews();
    return () => {
      active = false;
    };
  }, [data.products, data.store.legacy_samples]);

  const productCount = data.products.length;
  const totalStock = data.products.reduce((total, product) => total + (product.stock ?? 0), 0);
  const soldUnits = data.sales.reduce((total, sale) => total + sale.quantity, 0);
  const revenue = data.sales.reduce((total, sale) => total + sale.quantity * sale.unit_price, 0);
  const categoriesById = useMemo(
    () => new Map(data.categories.map((category) => [category.id, category.label])),
    [data.categories],
  );

  async function saveFields(next: string[]) {
    await act(async () => {
      const { error } = await supabase
        .from("stores")
        .update({ product_fields: next })
        .eq("id", storeId);
      if (error) throw error;
      setFieldName("");
    }, "Ficha técnica actualizada");
  }

  async function setStatus(id: string, status: string) {
    await act(async () => {
      const { error } = await supabase
        .from("store_products")
        .update(
          status === "vendido"
            ? { status, stock: 0, reserved: 0 }
            : { status, stock: Math.max(data.products.find((p) => p.id === id)?.stock ?? 1, 1) },
        )
        .eq("store_id", storeId)
        .eq("id", id);
      if (error) throw error;
    }, "Estado actualizado");
  }

  async function deleteSelectedProducts() {
    const ids = visibleSelectedIds(selectedIds, shownIds);
    if (!ids.length) return;
    setConfirmBulkDelete(false);
    await act(
      async () => {
        for (let i = 0; i < ids.length; i += 100) {
          const batch = ids.slice(i, i + 100);
          const { error } = await supabase
            .from("store_products")
            .update({ deleted: true })
            .eq("store_id", storeId)
            .in("id", batch);
          if (error) throw error;
        }
        setSelectedIds((current) => pruneSelectedIds(current, ids));
      },
      ids.length === 1 ? "Producto eliminado" : `${ids.length} productos eliminados`,
    );
  }

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["catalog", data.store.slug] }),
      queryClient.invalidateQueries({ queryKey: ["admin-store", storeId] }),
      queryClient.invalidateQueries({ queryKey: ["account"] }),
      queryClient.invalidateQueries({ queryKey: ["master-stores"] }),
    ]);
  }

  async function act(task: () => Promise<void>, message: string) {
    setBusy(true);
    try {
      await task();
      await refresh();
      toast.success(message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar.");
    } finally {
      setBusy(false);
    }
  }

  async function saveDesign(event: FormEvent) {
    event.preventDefault();
    if (!/^[0-9]{8,15}$/.test(phone) || !design.storeName.trim()) {
      toast.error("Revisa el nombre y el WhatsApp con código de país, sin espacios.");
      return;
    }
    await act(async () => {
      const socials = { ...cleanSocials({ instagram: design.instagram, tiktok: design.tiktok, facebook: design.facebook }), ...cleanMoney(design) };
      const heroImage = hero
        ? await uploadImage(hero, "store-images", `${storeId}/hero`)
        : tenantDesign(data.store.design, data.store.name, data.store.legacy_samples).heroImage;
      const { error } = await supabase
        .from("stores")
        .update({
          name: design.storeName.trim(),
          whatsapp: phone,
          design: { ...design, ...socials, heroImage },
        })
        .eq("id", storeId);
      if (error) throw error;
      setDesign((current) => ({ ...current, ...socials }));
      if (hero) setHeroPreview(URL.createObjectURL(hero));
      setHero(null);
    }, "Diseño guardado");
  }

  async function saveProduct(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    await act(async () => {
      const parsed = productSchema.parse(editing);
      const images = await Promise.all(
        gallery.map((item) =>
          item.file
            ? uploadImage(item.file, "store-images", `${storeId}/products`)
            : Promise.resolve(item.path ?? ""),
        ),
      );
      const cleanImages = images.filter(Boolean);
      const image = cleanImages[0] ?? parsed.image;
      if (
        !cleanImages.length &&
        !(data.store.legacy_samples && samples.some((product) => product.id === parsed.id))
      ) {
        throw new Error("Agrega al menos una foto del producto.");
      }
      if (
        !image &&
        !(data.store.legacy_samples && samples.some((product) => product.id === parsed.id))
      ) {
        throw new Error("Selecciona una foto del producto.");
      }
      if (variantsOn && variants.some((variant) => !variant.label)) {
        throw new Error("Completa todas las opciones de cada variante.");
      }
      const extra = {
        images: cleanImages.length ? cleanImages : parsed.image ? [parsed.image] : [],
        ...(variantsOn ? { variants } : {}),
        ...(attrsOn
          ? {
              attributes: Object.fromEntries(
                Object.entries(attrs).filter(([, value]) => value.trim()),
              ),
            }
          : {}),
      };
      const { error } = await supabase
        .from("store_products")
        .upsert({ ...parsed, ...extra, image, store_id: storeId }, { onConflict: "store_id,id" });
      if (error) throw error;
      setEditing(null);
    }, "Producto guardado");
  }

  async function addCategory(event: FormEvent) {
    event.preventDefault();
    await act(async () => {
      const { error } = await supabase
        .from("store_categories")
        .insert({ store_id: storeId, id: crypto.randomUUID(), label: categoryLabel(categoryName) });
      if (error) throw error;
      setCategoryName("");
    }, "Categoría creada");
  }

  function renameCategory(id: string, current: string) {
    const next = window.prompt("Nuevo nombre de la categoría", current);
    if (next == null || !next.trim() || categoryLabel(next) === current) return;
    void act(async () => {
      const { error } = await supabase
        .from("store_categories")
        .update({ label: categoryLabel(next) })
        .eq("store_id", storeId)
        .eq("id", id);
      if (error) throw new Error("No pudimos cambiar el nombre. Intenta de nuevo.");
    }, "Categoría actualizada");
  }

  async function openProduct(product: Product) {
    setEditing(product);
    setVariants(variantsOf(product));
    setAttrs((product.attributes ?? {}) as Record<string, string>);
    setGallery([]);
    const paths =
      Array.isArray(product.images) && product.images.length
        ? (product.images as string[])
        : product.image
          ? [product.image]
          : [];
    if (paths.length) {
      const privatePaths = paths.filter(
        (path) => !path.startsWith("/") && !path.startsWith("http"),
      );
      const signed = privatePaths.length
        ? await supabase.storage.from("store-images").createSignedUrls(privatePaths, 300)
        : { data: [], error: null };
      if (signed.error) {
        toast.error("No se pudieron cargar las fotos del producto.");
        return;
      }
      const urls = new Map(
        (signed.data ?? []).flatMap((item) =>
          item.signedUrl && item.path ? [[item.path, item.signedUrl] as const] : [],
        ),
      );
      setGallery(
        paths.flatMap((path) => {
          const url = path.startsWith("/") || path.startsWith("http") ? path : urls.get(path);
          return url ? [{ path, url }] : [];
        }),
      );
    } else if (data.store.legacy_samples) {
      const sample = samples.find((item) => item.id === product.id);
      if (sample) setGallery([{ url: sample.image, path: sample.image }]);
    }
  }

  function startNewProduct() {
    setVariants([]);
    setGallery([]);
    setAttrs({});
    setEditing({
      id: crypto.randomUUID(),
      brand: "",
      model: "",
      size: "",
      condition: "",
      price: 0,
      image: "",
      category: data.categories[0]?.id ?? "",
      stock: 1,
    });
  }

  const textFields: [keyof Design, string, boolean?][] = [
    ["storeName", "Nombre de la tienda"],
    ["subtitle", "Subtítulo"],
    ["announcement", "Anuncio"],
    ["heroKicker", "Texto pequeño de portada"],
    ["heroTitle", "Título de portada"],
    ["heroText", "Texto de portada", true],
    ["heroButton", "Texto del botón"],
    ["aboutTitle", "Título “Sobre nosotros”"],
    ["aboutText", "Texto “Sobre nosotros”", true],
    ["footerText", "Texto del pie de página"],
  ];

  const tabItems: { id: AdminTab; label: string; icon: typeof Package }[] = [
    ...(data.store.store_type === 'servicio' ? [{ id: 'services' as const, label: 'Profesionales y citas', icon: LayoutGrid }] : []),
    { id: "catalog", label: "Catálogo", icon: LayoutGrid },
    { id: "design", label: "Diseño y redes sociales", icon: Palette },
    { id: "orders", label: "Pedidos", icon: ShoppingBag },
    { id: "inventory", label: "Inventario & Ventas", icon: TrendingUp },
  ];

  return (
    <div className="mt-6">
      <StoreLink key={data.store.slug} slug={data.store.slug} />
      <StoreVisitsPanel key={storeId} storeId={storeId} />

      <div className="mt-8 rounded-2xl border border-border bg-card p-2 shadow-sm">
        <div
          role="tablist"
          aria-label="Administración de tienda"
          className="grid grid-cols-2 gap-2 md:grid-cols-4"
        >
          {tabItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${tab === item.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'services' && data.store.store_type === 'servicio' && <div role="tabpanel" className="mt-6"><ServiceAdmin storeId={storeId} slug={data.store.slug} professionals={data.professionals} slots={data.serviceSlots} appointments={data.appointments} images={data.serviceImages} money={money} /></div>}

      {tab === "catalog" && (
        <div role="tabpanel" className="mt-6 space-y-6">
          <SectionCard>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Tu escaparate
                </p>
                <h2 className="mt-1 text-2xl font-bold text-foreground">Catálogo</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {productCount} productos publicados en {data.categories.length} categorías
                </p>
              </div>
              <Button disabled={!data.categories.length || busy} onClick={startNewProduct}>
                <Plus />
                Nuevo producto
              </Button>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {data.categories.map((category) => (
                <span
                  key={category.id}
                  className="inline-flex items-center gap-1 rounded-full bg-muted py-1.5 pl-3 pr-1 text-sm font-medium text-foreground"
                >
                  <span className="uppercase">{category.label}</span>
                  {category.id !== "todo" && (
                    <button
                      type="button"
                      title={`Cambiar nombre de ${category.label}`}
                      aria-label={`Cambiar nombre de la categoría ${category.label}`}
                      disabled={busy}
                      onClick={() => renameCategory(category.id, category.label)}
                      className="min-h-11 min-w-11 rounded-full p-1 text-muted-foreground hover:bg-card hover:text-primary disabled:opacity-30"
                    >
                      <Pencil className="mx-auto h-3.5 w-3.5" />
                    </button>
                  )}
                  {category.id !== "todo" && (
                    <button
                      type="button"
                      title={`Eliminar ${category.label}`}
                      aria-label={`Eliminar categoría ${category.label}`}
                      disabled={
                        busy || data.products.some((product) => product.category === category.id)
                      }
                      onClick={() => {
                        if (window.confirm(`¿Eliminar la categoría ${category.label}?`)) {
                          void act(async () => {
                            const { error } = await supabase
                              .from("store_categories")
                              .delete()
                              .eq("store_id", storeId)
                              .eq("id", category.id);
                            if (error) throw new Error("Esta categoría tiene productos asociados.");
                          }, "Categoría eliminada");
                        }
                      }}
                      className="min-h-11 min-w-11 rounded-full p-1 text-muted-foreground hover:bg-card hover:text-destructive disabled:opacity-30"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </span>
              ))}
              <form onSubmit={addCategory} className="flex items-center gap-2">
                <Input
                  aria-label="Nueva categoría"
                  className="h-11 w-36 rounded-full"
                  placeholder="Nueva categoría"
                  value={categoryName}
                  onChange={(event) => setCategoryName(event.target.value)}
                  required
                  maxLength={100}
                />
                <Button type="submit" variant="outline" size="sm" disabled={busy}>
                  <Plus className="h-4 w-4" />
                  Agregar
                </Button>
              </form>
            </div>
          </SectionCard>

          {attrsOn && (
            <SectionCard>
              <h3 className="font-semibold text-foreground">Ficha técnica</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Añade campos que describan tus productos y ayuden a tus clientes.
              </p>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const field = fieldName.trim();
                  if (field && !productFields.includes(field))
                    void saveFields([...productFields, field]);
                }}
                className="mt-4 flex flex-wrap gap-2"
              >
                <Input
                  aria-label="Nuevo campo de ficha técnica"
                  className="max-w-xs"
                  maxLength={60}
                  required
                  value={fieldName}
                  onChange={(event) => setFieldName(event.target.value)}
                />
                <Button
                  type="submit"
                  variant="outline"
                  disabled={busy || productFields.length >= 30}
                >
                  <Plus />
                  Agregar campo
                </Button>
              </form>
              <div className="mt-3 flex flex-wrap gap-2">
                {productFields.map((field) => (
                  <span
                    key={field}
                    className="flex items-center gap-1 rounded-full border border-border py-1 pl-3 pr-1 text-sm"
                  >
                    {field}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6"
                      aria-label={`Quitar campo ${field}`}
                      disabled={busy}
                      onClick={() =>
                        void saveFields(productFields.filter((value) => value !== field))
                      }
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </span>
                ))}
              </div>
            </SectionCard>
          )}

          <SectionCard>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Productos</h3>
                <p className="text-sm text-muted-foreground">
                  Administra tus productos, precios y disponibilidad.
                </p>
              </div>
              {unique && (
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={hideSold}
                    onChange={(event) => setHideSold(event.target.checked)}
                  />
                  Ocultar vendidos
                </label>
              )}
            </div>
            {shown.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted px-3 py-2.5 sm:px-4">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground">
                  <Checkbox
                    aria-label="Seleccionar todos los productos visibles"
                    checked={allShownSelected}
                    disabled={busy}
                    onCheckedChange={() =>
                      setSelectedIds((current) => toggleAllVisibleIds(current, shownIds))
                    }
                  />
                  <span>Seleccionar todos</span>
                  {selectedVisible.length > 0 && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                      {selectedVisible.length === 1
                        ? "1 seleccionado"
                        : `${selectedVisible.length} seleccionados`}
                    </span>
                  )}
                </label>
                {selectedVisible.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => setSelectedIds(new Set())}
                    >
                      Deseleccionar
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={busy}
                      onClick={() => setConfirmBulkDelete(true)}
                    >
                      <Trash2 className="h-4 w-4" />
                      Eliminar seleccionados ({selectedVisible.length})
                    </Button>
                  </div>
                )}
              </div>
            )}
            <div className="mt-5 space-y-3">
              {shown.map((product) => {
                const stock = product.stock ?? 0;
                const category = categoriesById.get(product.category);
                const status = productStatuses.find((item) => item.id === product.status)?.label;
                const isSelected = selectedIds.has(product.id);
                return (
                  <article
                    key={product.id}
                    className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 transition sm:gap-4 sm:p-4 ${isSelected ? "border-primary/40 bg-primary/5" : "border-border/60 bg-muted/70"}`}
                  >
                    <Checkbox
                      aria-label={`Seleccionar ${product.brand} ${product.model}`}
                      checked={isSelected}
                      disabled={busy}
                      onCheckedChange={() =>
                        setSelectedIds((current) => toggleSelectedId(current, product.id))
                      }
                    />
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {productImageUrls[product.id] ? (
                        <img
                          src={productImageUrls[product.id]}
                          alt={`${product.brand} ${product.model}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <ImagePlus className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-40 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="break-words font-semibold text-foreground">
                          {product.brand} {product.model}
                        </h4>
                        {category && (
                          <span className="rounded-full bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground">
                            {category}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {formatMoney(product.price, money)}
                        {product.size ? ` · ${product.size}` : ""}
                      </p>
                      <span
                        className={`mt-1 inline-flex items-center gap-1.5 text-xs font-semibold ${stock === 0 ? "text-destructive" : stock <= 3 ? "text-warning" : "text-success"}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${stock === 0 ? "bg-destructive" : stock <= 3 ? "bg-warning" : "bg-success"}`}
                        />
                        {unique
                          ? (status ?? "Disponible")
                          : stock === 0
                            ? "Agotado"
                            : `${stock} disponibles`}
                      </span>
                    </div>
                    {unique && (
                      <select
                        aria-label={`Estado de ${product.model}`}
                        className="h-11 rounded-md border border-input bg-card px-2 text-sm"
                        disabled={busy}
                        value={product.status}
                        onChange={(event) => void setStatus(product.id, event.target.value)}
                      >
                        {productStatuses.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    )}
                    <div className="ml-auto flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void openProduct(product as Product)}
                      >
                        Editar
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`Eliminar ${product.model}`}
                        title="Eliminar producto"
                        disabled={busy}
                        onClick={() => {
                          if (
                            window.confirm(
                              `¿Eliminar ${product.model} del catálogo? Su historial de ventas se conservará.`,
                            )
                          ) {
                            void act(async () => {
                              const { error } = await supabase
                                .from("store_products")
                                .update({ deleted: true })
                                .eq("store_id", storeId)
                                .eq("id", product.id);
                              if (error) throw error;
                              setSelectedIds((current) => pruneSelectedIds(current, [product.id]));
                            }, "Producto eliminado");
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </article>
                );
              })}
              {shown.length === 0 && (
                <p className="rounded-xl bg-muted p-8 text-center text-sm text-muted-foreground">
                  Todavía no hay productos para mostrar.
                </p>
              )}
            </div>
          </SectionCard>
          {active.length > 0 && (
            <p className="px-1 text-sm text-muted-foreground">
              Módulos activos: {active.map((module) => module.label).join(" · ")}
            </p>
          )}
        </div>
      )}

      {tab === "design" && (
        <div role="tabpanel" className="mt-6 grid items-start gap-6 lg:grid-cols-2">
          <form onSubmit={saveDesign} className="space-y-5">
            <SectionCard>
                <fieldset className="space-y-3">
                  <legend className="text-base font-bold text-foreground">Redes sociales</legend>
                  <p className="text-sm text-muted-foreground">
                    Opcional. Escribe el usuario (por ejemplo @mitienda) o pega el enlace del perfil. Se muestran como íconos al pie de tu tienda.
                  </p>
                  <div className="grid gap-4">
                    {socialNetworks.map((network) => (
                      <label key={network} className="space-y-1 text-sm font-medium text-foreground">
                        <span>{socialLabels[network]}</span>
                        <Input
                          maxLength={200}
                          autoCapitalize="none"
                          placeholder={socialPlaceholders[network]}
                          value={design[network]}
                          onChange={(event) => setDesign({ ...design, [network]: event.target.value })}
                        />
                      </label>
                    ))}
                  </div>
                </fieldset>
              <Button type="submit" variant="outline" disabled={busy} className="mt-5 min-h-11 w-full sm:w-auto">
                <Save />
                {busy ? "Guardando…" : "Guardar redes sociales"}
              </Button>
            </SectionCard>
            <SectionCard>
              <fieldset className="space-y-3">
                <legend className="text-base font-bold text-foreground">País y moneda</legend>
                <p className="text-sm text-muted-foreground">
                  Tus precios se muestran en la moneda que elijas. Cambiar la moneda no convierte los precios guardados: revísalos después.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1 text-sm font-medium text-foreground">
                    <span>País</span>
                    <select
                      className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                      value={design.country}
                      onChange={(event) => setDesign({ ...design, ...countryDefaults(event.target.value) })}
                    >
                      {countries.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </label>
                  <label className="space-y-1 text-sm font-medium text-foreground">
                    <span>Moneda principal</span>
                    <select
                      className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                      value={design.currency}
                      onChange={(event) => setDesign({ ...design, currency: event.target.value })}
                    >
                      {currencyCodes.map((code) => <option key={code} value={code}>{currencies[code].label}</option>)}
                    </select>
                  </label>
                </div>
                {design.currency !== "USD" && (
                  <>
                    <label className="flex min-h-11 items-center justify-between gap-3 text-sm font-medium text-foreground">
                      <span>Mostrar referencia en USD</span>
                      <Switch
                        checked={storeMoney(design).usdReference}
                        onCheckedChange={(on) => setDesign({ ...design, usdReference: on ? "si" : "no" })}
                      />
                    </label>
                    <label className="block space-y-1 text-sm font-medium text-foreground">
                      <span>Tasa de cambio manual (opcional)</span>
                      <Input
                        inputMode="decimal"
                        maxLength={20}
                        placeholder="Ej.: 36,50"
                        value={design.usdRate}
                        onChange={(event) => setDesign({ ...design, usdRate: event.target.value })}
                      />
                      <span className="block text-xs font-normal text-muted-foreground">
                        Cuánto vale 1 USD en tu moneda ({design.currency} por USD). Sin tasa, la referencia no se muestra.
                      </span>
                    </label>
                  </>
                )}
              </fieldset>
              <Button type="submit" variant="outline" disabled={busy} className="mt-5 min-h-11 w-full sm:w-auto">
                <Save />
                {busy ? "Guardando…" : "Guardar moneda"}
              </Button>
            </SectionCard>
            <SectionCard>
              <div>
                <h2 className="text-xl font-bold text-foreground">Logo y portada</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Dale a tu tienda una identidad que tus clientes recuerden.
                </p>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <UploadTile
                  title="Subir logo"
                  description="Arrastra o elige una imagen"
                  preview={logoPreview}
                  onFile={(file) => {
                    void act(async () => {
                      const path = await uploadImage(file, "store-images", `${storeId}/logo`);
                      const { error } = await supabase
                        .from("stores")
                        .update({ logo_path: path })
                        .eq("id", storeId);
                      if (error) throw error;
                      setLogoPreview(URL.createObjectURL(file));
                    }, "Logo actualizado");
                  }}
                />
                <UploadTile
                  title="Subir portada"
                  description="JPG, PNG o WebP · hasta 10 MB"
                  preview={heroPreview}
                  onFile={(file) => {
                    setHero(file);
                    setHeroPreview(URL.createObjectURL(file));
                  }}
                />
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xl font-bold text-foreground">Colores y tipografía</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Elige una paleta o personaliza los colores.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {palettes.map((palette) => (
                  <button
                    key={palette.name}
                    type="button"
                    onClick={() =>
                      setDesign({
                        ...design,
                        primaryColor: palette.primary,
                        secondaryColor: palette.secondary,
                      })
                    }
                    className={`rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm ${design.primaryColor === palette.primary ? "border-primary ring-1 ring-primary" : "border-border"}`}
                  >
                    <span className="mb-2 flex gap-1">
                      <span
                        className="h-5 w-5 rounded-full"
                        style={{ backgroundColor: palette.primary }}
                      />
                      <span
                        className="h-5 w-5 rounded-full"
                        style={{ backgroundColor: palette.secondary }}
                      />
                    </span>
                    <span className="text-xs font-semibold text-foreground">{palette.name}</span>
                  </button>
                ))}
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {(["primaryColor", "secondaryColor"] as const).map((key, index) => (
                  <label
                    key={key}
                    className="flex items-center justify-between rounded-xl bg-muted p-3 text-sm font-medium text-foreground"
                  >
                    <span>{index ? "Color secundario" : "Color principal"}</span>
                    <input
                      aria-label={index ? "Color secundario" : "Color principal"}
                      type="color"
                      className="h-11 w-14 cursor-pointer rounded-md border border-input bg-card p-1"
                      value={design[key]}
                      onChange={(event) => setDesign({ ...design, [key]: event.target.value })}
                    />
                  </label>
                ))}
                <label                 className="space-y-1 text-sm font-medium text-foreground">
                  <span>Tipografía de títulos</span>
                  <select
                    className="h-11 w-full rounded-md border border-input bg-card px-3"
                    value={design.displayFont}
                    onChange={(event) => setDesign({ ...design, displayFont: event.target.value })}
                  >
                    {displayFonts.map((font) => (
                      <option key={font}>{font}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-sm font-medium text-foreground">
                  <span>Tipografía de textos</span>
                  <select
                    className="h-11 w-full rounded-md border border-input bg-card px-3"
                    value={design.bodyFont}
                    onChange={(event) => setDesign({ ...design, bodyFont: event.target.value })}
                  >
                    {bodyFonts.map((font) => (
                      <option key={font}>{font}</option>
                    ))}
                  </select>
                </label>
              </div>
            </SectionCard>

            <SectionCard>
              <h2 className="text-xl font-bold text-foreground">Textos y WhatsApp</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Completa la información que verá cada visitante.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {textFields.map(([key, label, long]) => (
                  <label
                    key={key}
                    className={`space-y-1 text-sm font-medium text-foreground ${long ? "sm:col-span-2" : ""}`}
                  >
                    <span>{label}</span>
                    {long ? (
                      <textarea
                        maxLength={2000}
                        className="min-h-20 w-full rounded-md border border-input bg-card px-3 py-2"
                        value={design[key]}
                        onChange={(event) => setDesign({ ...design, [key]: event.target.value })}
                      />
                    ) : (
                      <Input
                        maxLength={200}
                        required={key === "storeName"}
                        value={design[key]}
                        onChange={(event) => setDesign({ ...design, [key]: event.target.value })}
                      />
                    )}
                  </label>
                ))}
                <label className="space-y-1 text-sm font-medium text-foreground sm:col-span-2">
                  <span>WhatsApp (código de país y número)</span>
                  <Input
                    value={phone}
                    required
                    pattern="[0-9]{8,15}"
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </label>

              </div>
              <Button disabled={busy} className="mt-5 w-full sm:w-auto">
                <Save />
                Guardar cambios
              </Button>
            </SectionCard>
          </form>

          <aside className="lg:sticky lg:top-6">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                  En vivo
                </p>
                <h2 className="text-xl font-bold text-foreground">Vista previa</h2>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
                Actualizada
              </span>
            </div>
            <div className="mx-auto max-w-[330px] rounded-[2.5rem] border-[10px] border-slate-900 bg-slate-900 p-1 shadow-2xl">
              <div
                className="relative overflow-hidden rounded-[1.9rem] bg-white"
                style={designStyle(design)}
              >
                <div className="mx-auto mt-2 h-4 w-20 rounded-full bg-slate-900" />
                <div className="px-4 pb-6 pt-3">
                  <div className="flex h-12 items-center justify-center border-b border-slate-100">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt={design.storeName}
                        className="max-h-8 max-w-36 object-contain"
                      />
                    ) : (
                      <span className="font-display text-sm font-bold uppercase">
                        {design.storeName || "Tu tienda"}
                      </span>
                    )}
                  </div>
                  {design.announcement && (
                    <div className="mt-2 text-center text-[8px] uppercase tracking-wider text-slate-500">
                      {design.announcement}
                    </div>
                  )}
                  <div
                    className="relative mt-3 flex min-h-[245px] flex-col justify-end overflow-hidden rounded-2xl bg-slate-100 p-5"
                    style={{ color: heroPreview || hero ? "white" : "#1e293b" }}
                  >
                    {heroPreview && (
                      <img
                        src={heroPreview}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                    {(heroPreview || hero) && <div className="absolute inset-0 bg-slate-950/45" />}
                    <div className="relative z-10">
                      <p className="text-[9px] uppercase tracking-[0.2em]">{design.heroKicker}</p>
                      <h3 className="mt-2 break-words font-display text-2xl uppercase leading-tight">
                        {design.heroTitle || design.storeName}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-xs opacity-90">
                        {design.heroText || design.subtitle}
                      </p>
                      <span
                        className="mt-4 inline-flex rounded-md px-3 py-2 text-[10px] font-bold text-white"
                        style={{ backgroundColor: design.primaryColor }}
                      >
                        {design.heroButton || "Ver productos"}{" "}
                        <ArrowUpRight className="ml-1 h-3 w-3" />
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    {["Novedades", "Colección", "Ofertas"].map((label, index) => (
                      <div
                        key={label}
                        className="h-16 flex-1 rounded-lg"
                        style={{ backgroundColor: index === 0 ? design.secondaryColor : "#f1f5f9" }}
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-center text-[9px] text-slate-400">{design.footerText}</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {tab === "orders" && (
        <div role="tabpanel" className="mt-6">
          <SectionCard>
            <div className="mb-5">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                Gestiona tus ventas
              </p>
              <h2 className="mt-1 text-2xl font-bold text-foreground">Pedidos</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Confirma, entrega o cancela pedidos de tus clientes.
              </p>
            </div>
            <OrdersPanel
              money={money}
              orders={data.orders}
              busy={busy}
              storeName={data.store.name}
              onStatus={(id, status) =>
                void act(async () => {
                  const { error } = await supabase.rpc("set_store_order_status", {
                    target: storeId,
                    order_id: id,
                    new_status: status,
                  });
                  if (error) throw new Error(error.message);
                }, "Pedido actualizado")
              }
            />
          </SectionCard>
        </div>
      )}

      {tab === "inventory" && (
        <div role="tabpanel" className="mt-6 space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Rendimiento de tu tienda
            </p>
            <h2 className="mt-1 text-2xl font-bold text-foreground">Inventario &amp; Ventas</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Las ventas se cuentan con los pedidos pagados.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                label: "Unidades disponibles",
                value: totalStock,
                icon: Package,
                style: "bg-brand-50 text-brand-700",
              },
              {
                label: "Unidades vendidas",
                value: soldUnits,
                icon: ShoppingBag,
                style: "bg-success/10 text-success",
              },
              {
                label: "Total vendido",
                value: formatMoney(revenue, money),
                icon: TrendingUp,
                style: "bg-brand-50 text-brand-700",
              },
            ].map((metric) => {
              const Icon = metric.icon;
              return (
                <SectionCard key={metric.label}>
                  <span className={`inline-flex rounded-xl p-2.5 ${metric.style}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-4 text-sm text-muted-foreground">{metric.label}</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">{metric.value}</p>
                </SectionCard>
              );
            })}
          </div>
          <SectionCard>
            <h3 className="text-lg font-semibold text-foreground">Stock de productos</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[580px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="py-3">Producto</th>
                    <th>Stock</th>
                    <th>Reservados</th>
                    <th>Vendidos</th>
                    <th>Última venta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.products.map((product) => (
                    <tr key={product.id}>
                      <td className="py-4 font-medium text-foreground">
                        {product.brand} {product.model}
                      </td>
                      <td>{product.stock}</td>
                      <td>{product.reserved}</td>
                      <td>{product.sold}</td>
                      <td>
                        {product.last_sold_at
                          ? new Date(product.last_sold_at).toLocaleDateString("es-CL")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
          <SectionCard>
            <h3 className="text-lg font-semibold text-foreground">Historial de ventas</h3>
            <div className="mt-3 divide-y divide-border">
              {data.sales.length ? (
                data.sales.map((sale) => (
                  <div key={sale.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm">
                    <span className="font-medium text-foreground">
                      {sale.product_name} · {sale.quantity} unidad(es)
                    </span>
                    <span className="text-muted-foreground">
                      {formatMoney(sale.quantity * sale.unit_price, money)} ·{" "}
                      {new Date(sale.sold_at).toLocaleDateString("es-CL")}
                    </span>
                  </div>
                ))
              ) : (
                <p className="py-4 text-sm text-muted-foreground">Sin ventas registradas.</p>
              )}
            </div>
          </SectionCard>
        </div>
      )}

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open && !busy) setEditing(null);
        }}
      >
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-x-hidden overflow-y-auto rounded-2xl [&_.sr-only]:left-0">
          <DialogHeader>
            <DialogTitle>{editing?.brand ? "Editar producto" : "Nuevo producto"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <form onSubmit={saveProduct} className="space-y-5">
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-foreground">Galería de imágenes</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Sube varias fotos y arrástralas para elegir el orden.
                    </p>
                  </div>
                  <span className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
                    {gallery.length}/6 fotos
                  </span>
                </div>
                <div className="mt-4">
                  <PhotosEditor value={gallery} onChange={setGallery} />
                </div>
                {!photosOn && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Las imágenes adicionales se guardarán; activa el módulo de galería para
                    mostrarlas en la tienda.
                  </p>
                )}
              </div>
              {unique && (
                <label className="block space-y-1">
                  <span>Condición</span>
                  <select
                    className="h-11 w-full rounded-md border border-input bg-card px-3"
                    value={editing.condition}
                    onChange={(event) => setEditing({ ...editing, condition: event.target.value })}
                  >
                    <option value="">Sin indicar</option>
                    {[...new Set([...conditions, editing.condition].filter(Boolean))].map(
                      (condition) => (
                        <option key={condition}>{condition}</option>
                      ),
                    )}
                  </select>
                </label>
              )}
              {(unique
                ? (["brand", "model", "size"] as const)
                : (["brand", "model", "size", "condition"] as const)
              ).map((key, index) => (
                <label key={key} className="block space-y-1">
                  <span>
                    {
                      [
                        "Marca",
                        "Nombre del producto",
                        variantsOn ? "Detalle (opcional)" : "Variante / talla",
                        "Estado / descripción",
                      ][index]
                    }
                  </span>
                  <Input
                    required={key === "model"}
                    value={editing[key]}
                    onChange={(event) => setEditing({ ...editing, [key]: event.target.value })}
                  />
                </label>
              ))}
              <label className="block space-y-1">
                <span>Precio ({money.currency})</span>
                <Input
                  type="number"
                  required
                  min={0}
                  step={priceStep(money)}
                  value={priceToInput(editing.price, money)}
                  onChange={(event) =>
                    setEditing({ ...editing, price: priceFromInput(Number(event.target.value), money) })
                  }
                />
              </label>
              {variantsOn && <VariantsEditor axes={axes} value={variants} onChange={setVariants} money={money} />}
              {attrsOn && (
                <AttributesEditor fields={productFields} value={attrs} onChange={setAttrs} />
              )}
              <label className={`block space-y-1 ${variantsOn && variants.length ? "hidden" : ""}`}>
                <span>Stock</span>
                <Input
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={editing.stock ?? 1}
                  onChange={(event) =>
                    setEditing({ ...editing, stock: Number(event.target.value) })
                  }
                />
              </label>
              <label className="block space-y-1">
                <span>Categoría</span>
                <select
                  className="h-11 w-full rounded-md border border-input bg-card px-3"
                  value={editing.category}
                  onChange={(event) => setEditing({ ...editing, category: event.target.value })}
                >
                  {data.categories
                    .filter((category) => category.id !== "todo")
                    .map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.label.toLocaleUpperCase("es-CL")}
                      </option>
                    ))}
                </select>
              </label>
              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => setEditing(null)}
                >
                  Cancelar
                </Button>
                <Button disabled={busy}>
                  <Save />
                  Guardar producto
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmBulkDelete} onOpenChange={setConfirmBulkDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {selectedVisible.length === 1
                ? "¿Eliminar 1 producto del catálogo?"
                : `¿Eliminar ${selectedVisible.length} productos del catálogo?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Los productos seleccionados dejarán de mostrarse en tu tienda. Su historial de ventas
              se conservará.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              className={buttonVariants({ variant: "destructive" })}
              onClick={() => void deleteSelectedProducts()}
            >
              Eliminar {selectedVisible.length === 1 ? "producto" : `${selectedVisible.length} productos`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
