import { createFileRoute, Link } from '@tanstack/react-router';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Camera, Plus, Save, PackageCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { accountQuery, catalogQuery } from '@/lib/store.queries';
import { mergeCatalog } from '@/lib/catalog';
import { categories, formatCLP, type Product } from '@/lib/products';
import { productSchema } from '@/lib/store.schemas';
import { uploadImage } from '@/lib/image-upload';
import { bodyFonts, displayFonts, readDesign, type Design } from '@/lib/design';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/_authenticated/admin')({
  head: () => pageMeta('Administrar tienda', 'Gestión de productos, fotos, precios y logo de Segundo Paso.'),
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(accountQuery), context.queryClient.ensureQueryData(catalogQuery)]); },
  component: Admin,
});
function Admin() {
  const { data: account } = useSuspenseQuery(accountQuery);
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Product | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [design, setDesign] = useState<Design>(() => readDesign(catalog.design));
  const [heroFile, setHeroFile] = useState<File | null>(null);
  async function saveDesign(event: FormEvent) {
    event.preventDefault(); setBusy(true);
    try {
      const { data: current, error: readError } = await supabase.from('store_settings').select('design').eq('id', true).maybeSingle();
      if (readError) throw readError;
      const heroImage = heroFile ? await uploadImage(heroFile, 'store-images', 'hero') : readDesign(current?.design).heroImage;
      const { error } = await supabase.from('store_settings').upsert({ id: true, design: { ...design, heroImage } });
      if (error) throw error;
      setHeroFile(null); await queryClient.invalidateQueries({ queryKey: ['catalog'] }); toast.success('Diseño guardado');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'No se pudo guardar el diseño.'); }
    finally { setBusy(false); }
  }
  const textFields: [keyof Design, string, boolean?][] = [['storeName','Nombre de la tienda'],['announcement','Barra de anuncio'],['heroKicker','Texto pequeño de portada'],['heroTitle','Título de portada'],['heroText','Subtítulo de portada', true],['heroButton','Botón de portada'],['aboutTitle','Título "Sobre nosotros"'],['aboutText','Texto "Sobre nosotros"', true],['footerText','Texto del pie de página']];
  const list = mergeCatalog(catalog.products as Product[]);
  async function save(event: FormEvent) {
    event.preventDefault(); if (!editing) return; setBusy(true);
    try {
      const parsed = productSchema.parse(editing);
      let image = parsed.image;
      if (photo) image = await uploadImage(photo, 'store-images', 'products');
      else if (image.startsWith('http')) {
        const { data, error } = await supabase.from('product_overrides').select('image').eq('id', parsed.id).maybeSingle();
        if (error) throw error;
        image = data?.image ?? '';
      }
      if (!image) throw new Error('Selecciona una foto para el producto.');
      const { error } = await supabase.from('product_overrides').upsert({ ...parsed, image });
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ['catalog'] }); setEditing(null); setPhoto(null); toast.success('Producto guardado');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'No se pudo guardar el producto.'); }
    finally { setBusy(false); }
  }
  async function markSold(p: Product) {
    const stock = p.stock ?? 1; if (stock < 1) return; setBusy(true);
    try {
      const { data: row, error: readError } = await supabase.from('product_overrides').select('image').eq('id', p.id).maybeSingle();
      if (readError) throw readError;
      const image = row?.image ?? (p.image.startsWith('http') ? '' : p.image);
      const parsed = productSchema.parse({ ...p, stock, sold: p.sold ?? 0 });
      const { error } = await supabase.from('product_overrides').upsert({ ...parsed, image, stock: stock - 1, sold: (p.sold ?? 0) + 1, last_sold_at: new Date().toISOString() });
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ['catalog'] }); toast.success('Venta registrada');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'No se pudo registrar la venta.'); }
    finally { setBusy(false); }
  }
  async function logo(file: File | undefined) {
    if (!file) return; setBusy(true);
    try {
      const path = await uploadImage(file, 'store-images', 'logo');
      const { error } = await supabase.from('store_settings').upsert({ id: true, logo_url: path });
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ['catalog'] }); toast.success('Logo actualizado');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'No se pudo actualizar el logo.'); }
    finally { setBusy(false); }
  }
  if (!account.isAdmin) return <main className="mx-auto max-w-3xl px-6 py-16"><h1 className="font-display text-3xl">Acceso restringido</h1><p className="mt-4">Solo el administrador puede modificar la tienda.</p><Button asChild variant="link"><Link to="/perfil">Volver a mi perfil</Link></Button></main>;
  return <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 md:px-8">
    <div className="flex flex-wrap gap-3"><Button asChild variant="outline"><Link to="/">Ver tienda</Link></Button><Button asChild variant="ghost"><Link to="/perfil">Mi perfil</Link></Button></div>
    <h1 className="mt-10 font-display text-3xl uppercase md:text-4xl">Administrar tienda</h1>
    <section className="mt-8 flex flex-wrap items-center gap-5 border-y border-border py-6"><h2 className="text-lg font-semibold">Logo de la tienda</h2>{catalog.logo && <img src={catalog.logo} alt="Logo de la tienda" className="h-16 max-w-40 object-contain" />}<Button asChild variant="outline" disabled={busy}><label className="cursor-pointer"><Camera />Cambiar logo<input type="file" aria-label="Logo de la tienda" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={e => { void logo(e.target.files?.[0]); e.target.value = ''; }} /></label></Button></section>
    <section className="mt-10 border-b border-border pb-10"><h2 className="font-display text-2xl uppercase">Textos y diseño</h2>
      <form onSubmit={saveDesign} className="mt-6 grid gap-4 md:grid-cols-2">
        {textFields.map(([key, label, long]) => <label key={key} className={`block space-y-1 ${long ? 'md:col-span-2' : ''}`}><span>{label}</span>{long ? <textarea className="min-h-20 w-full rounded-md border border-input bg-background px-3 py-2" value={design[key]} onChange={e => setDesign({ ...design, [key]: e.target.value })} /> : <Input value={design[key]} onChange={e => setDesign({ ...design, [key]: e.target.value })} />}</label>)}
        <label className="block space-y-1"><span>Letra de títulos</span><select className="h-10 w-full rounded-md border border-input bg-background px-3" style={{ fontFamily: `"${design.displayFont}"` }} value={design.displayFont} onChange={e => setDesign({ ...design, displayFont: e.target.value })}>{displayFonts.map(f => <option key={f} value={f} style={{ fontFamily: `"${f}"` }}>{f}</option>)}</select></label>
        <label className="block space-y-1"><span>Letra de textos</span><select className="h-10 w-full rounded-md border border-input bg-background px-3" style={{ fontFamily: `"${design.bodyFont}"` }} value={design.bodyFont} onChange={e => setDesign({ ...design, bodyFont: e.target.value })}>{bodyFonts.map(f => <option key={f} value={f} style={{ fontFamily: `"${f}"` }}>{f}</option>)}</select></label>
        <label className="flex items-center gap-3"><span>Color principal</span><input type="color" value={design.primaryColor} onChange={e => setDesign({ ...design, primaryColor: e.target.value })} className="h-10 w-16 cursor-pointer rounded border border-input" /></label>
        <label className="block space-y-1"><span>Foto de portada</span><Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setHeroFile(e.target.files?.[0] ?? null)} /></label>
        <div className="md:col-span-2 rounded-md border border-border p-4"><p className="text-sm text-muted-foreground">Vista previa</p><p className="text-3xl uppercase" style={{ fontFamily: `"${design.displayFont}"`, color: design.primaryColor }}>{design.storeName}</p><p style={{ fontFamily: `"${design.bodyFont}"` }}>{design.heroText}</p></div>
        <Button disabled={busy} className="md:col-span-2"><Save />{busy ? 'Guardando…' : 'Guardar textos y diseño'}</Button>
      </form>
    </section>
    <section className="mt-10 border-b border-border pb-10"><h2 className="font-display text-2xl uppercase">Inventario y ventas</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">{[['Pares disponibles', list.reduce((a, p) => a + (p.stock ?? 1), 0)], ['Pares vendidos', list.reduce((a, p) => a + (p.sold ?? 0), 0)], ['Total vendido', formatCLP(list.reduce((a, p) => a + (p.sold ?? 0) * p.price, 0))]].map(([label, value]) => <div key={label} className="rounded-md border border-border p-4"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></div>)}</div>
      <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-muted-foreground"><tr><th className="py-2">Zapato</th><th>Talla</th><th>Stock</th><th>Vendidos</th><th>Última venta</th><th></th></tr></thead><tbody className="divide-y divide-border">{list.map(p => <tr key={p.id}><td className="py-3">{p.brand} {p.model}</td><td>{p.size}</td><td>{(p.stock ?? 1) > 0 ? p.stock ?? 1 : <span className="text-destructive">Agotado</span>}</td><td>{p.sold ?? 0}</td><td>{p.last_sold_at ? new Date(p.last_sold_at).toLocaleDateString('es-CL') : '—'}</td><td className="text-right"><Button size="sm" variant="outline" disabled={busy || (p.stock ?? 1) < 1} onClick={() => void markSold(p)}><PackageCheck />Marcar vendido</Button></td></tr>)}</tbody></table></div>
    </section>
    <section className="mt-10"><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="font-display text-2xl uppercase">Productos</h2><Button onClick={() => { setPhoto(null); setEditing({ id: crypto.randomUUID(), brand: '', model: '', size: '', condition: 'Excelente estado', price: 0, image: '', category: 'zapatillas' }); }}><Plus />Nuevo producto</Button></div>
      <div className="mt-6 divide-y divide-border">{list.map(p => <article key={p.id} className="flex items-center gap-4 py-5"><img src={p.image} alt={`${p.brand} ${p.model}`} className="h-20 w-20 shrink-0 rounded-md object-cover" /><div className="min-w-0 flex-1"><p className="text-sm text-muted-foreground">{p.brand} · Talla {p.size}</p><h3 className="break-words font-semibold">{p.model}</h3><p>{formatCLP(p.price)}{(p.stock ?? 1) < 1 && ' · Agotado (oculto en la tienda)'}</p></div><Button variant="outline" onClick={() => { setPhoto(null); setEditing(p); }}>Editar</Button></article>)}</div>
    </section>
    <Dialog open={Boolean(editing)} onOpenChange={open => { if (!open && !busy) setEditing(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>Editar producto</DialogTitle></DialogHeader>{editing && <form onSubmit={save} className="space-y-4">
      {(['brand','model','size','condition'] as const).map((field, index) => <label key={field} className="block space-y-1"><span>{['Marca','Modelo','Talla','Estado'][index]}</span><Input required value={editing[field]} onChange={e => setEditing({ ...editing, [field]: e.target.value })} /></label>)}
      <label className="block space-y-1"><span>Precio (CLP)</span><Input type="number" required min={0} step={1} value={editing.price} onChange={e => setEditing({ ...editing, price: Number(e.target.value) })} /></label>
      <label className="block space-y-1"><span>Stock (pares disponibles)</span><Input type="number" min={0} step={1} value={editing.stock ?? 1} onChange={e => setEditing({ ...editing, stock: Number(e.target.value) })} /></label>
      <label className="block space-y-1"><span>Categoría</span><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-foreground" value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value as Product['category'] })}>{categories.filter(c => c.id !== 'todo').map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
      <label className="block space-y-2"><span>Foto del producto</span><Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setPhoto(e.target.files?.[0] ?? null)} />{editing.image && !photo && <img src={editing.image} alt="Foto actual" className="h-24 w-24 object-cover" />}</label>
      <Button disabled={busy} className="w-full"><Save />{busy ? 'Guardando…' : 'Guardar producto'}</Button>
    </form>}</DialogContent></Dialog>
  </main>;
}