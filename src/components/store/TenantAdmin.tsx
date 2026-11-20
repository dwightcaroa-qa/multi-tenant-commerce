import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Camera, Plus, Save, Trash2 } from 'lucide-react';
import { OrdersPanel } from './OrdersPanel';
import { StoreLink } from './StoreLink';
import { AttributesEditor, PhotosEditor, VariantsEditor, type GalleryItem } from './ProductExtras';
import { variantsOf, type Variant } from '@/lib/variants';
import { isModuleOn, readModules, productStatuses, conditions } from '@/lib/modules';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { adminStoreQuery } from '@/lib/store.queries';
import { formatCLP, products as samples, type Product } from '@/lib/products';
import { productSchema } from '@/lib/store.schemas';
import { uploadImage } from '@/lib/image-upload';
import { bodyFonts, displayFonts, tenantDesign, designStyle, type Design } from '@/lib/design';

export function TenantAdmin({ storeId }: { storeId: string }) {
  const { data } = useSuspenseQuery(adminStoreQuery(storeId));
  const queryClient = useQueryClient();
  const [design, setDesign] = useState(() => tenantDesign(data.store.design, data.store.name, data.store.legacy_samples));
  const [phone, setPhone] = useState(data.store.whatsapp);
  const [hero, setHero] = useState<File | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [preview, setPreview] = useState('');
  const [hideSold, setHideSold] = useState(false);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [attrs, setAttrs] = useState<Record<string, string>>({});
  const [fieldName, setFieldName] = useState('');
  const variantsOn = isModuleOn(data.store.modules, 'variantes');
  const photosOn = isModuleOn(data.store.modules, 'fotos');
  const attrsOn = isModuleOn(data.store.modules, 'atributos');
  const axes = readModules(data.store.modules)['variantes']?.axes ?? [];
  const productFields = Array.isArray(data.store.product_fields) ? data.store.product_fields as string[] : [];
  async function saveFields(next: string[]) { await act(async () => { const { error } = await supabase.from('stores').update({ product_fields: next }).eq('id', storeId); if (error) throw error; setFieldName(''); }, 'Ficha técnica actualizada'); }
  const unique = isModuleOn(data.store.modules, 'piezas_unicas');
  const active = data.modules.filter(m => isModuleOn(data.store.modules, m.id));
  const shown = data.products.filter(p => !(unique && hideSold && p.status === 'vendido'));
  async function setStatus(id: string, status: string) { await act(async () => { const { error } = await supabase.from('store_products').update(status === 'vendido' ? { status, stock: 0, reserved: 0 } : { status, stock: Math.max(data.products.find(p => p.id === id)?.stock ?? 1, 1) }).eq('store_id', storeId).eq('id', id); if (error) throw error; }, 'Estado actualizado'); }
  async function refresh() {
    await Promise.all([queryClient.invalidateQueries({ queryKey: ['catalog', data.store.slug] }), queryClient.invalidateQueries({ queryKey: ['admin-store', storeId] }), queryClient.invalidateQueries({ queryKey: ['account'] }), queryClient.invalidateQueries({ queryKey: ['master-stores'] })]);
  }
  async function act(task: () => Promise<void>, message: string) {
    setBusy(true);
    try { await task(); await refresh(); toast.success(message); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'No se pudo guardar.'); }
    finally { setBusy(false); }
  }
  async function saveDesign(e: FormEvent) {
    e.preventDefault();
    if (!/^[0-9]{8,15}$/.test(phone) || !design.storeName.trim()) { toast.error('Revisa el nombre y el WhatsApp con código de país, sin espacios.'); return; }
    await act(async () => {
      const heroImage = hero ? await uploadImage(hero, 'store-images', `${storeId}/hero`) : tenantDesign(data.store.design, data.store.name, data.store.legacy_samples).heroImage;
      const { error } = await supabase.from('stores').update({ name: design.storeName.trim(), whatsapp: phone, design: { ...design, heroImage } }).eq('id', storeId);
      if (error) throw error;
      setHero(null);
    }, 'Diseño guardado');
  }
  async function saveProduct(e: FormEvent) {
    e.preventDefault(); if (!editing) return;
    await act(async () => {
      const parsed = productSchema.parse(editing);
      const images = photosOn ? await Promise.all(gallery.map(g => g.file ? uploadImage(g.file, 'store-images', `${storeId}/products`) : Promise.resolve(g.path ?? ''))) : [];
      const image = photosOn ? (images[0] ?? (data.store.legacy_samples ? '' : parsed.image)) : photo ? await uploadImage(photo, 'store-images', `${storeId}/products`) : parsed.image;
      if (!image && !(data.store.legacy_samples && samples.some(p => p.id === parsed.id))) throw new Error('Selecciona una foto del producto.');
      if (variantsOn && variants.some(v => !v.label)) throw new Error('Completa todas las opciones de cada variante.');
      const extra = { ...(photosOn ? { images } : {}), ...(variantsOn ? { variants } : {}), ...(attrsOn ? { attributes: Object.fromEntries(Object.entries(attrs).filter(([, v]) => v.trim())) } : {}) };
      const { error } = await supabase.from('store_products').upsert({ ...parsed, ...extra, image, store_id: storeId }, { onConflict: 'store_id,id' });
      if (error) throw error;
      setEditing(null); setPhoto(null);
    }, 'Producto guardado');
  }
  async function addCategory(e: FormEvent) {
    e.preventDefault();
    await act(async () => {
      const { error } = await supabase.from('store_categories').insert({ store_id: storeId, id: crypto.randomUUID(), label: categoryName.trim() });
      if (error) throw error; setCategoryName('');
    }, 'Categoría creada');
  }
  async function openProduct(p: Product) {
    setPhoto(null); setPreview(''); setEditing(p); setVariants(variantsOf(p)); setAttrs((p.attributes ?? {}) as Record<string, string>); setGallery([]);
    const paths = Array.isArray(p.images) && p.images.length ? p.images as string[] : p.image ? [p.image] : [];
    if (photosOn && paths.length) { const { data: signed } = await supabase.storage.from('store-images').createSignedUrls(paths, 3600); setGallery((signed ?? []).flatMap(x => x.signedUrl && x.path ? [{ path: x.path, url: x.signedUrl }] : [])); }
    if (p.image) { const { data: signed } = await supabase.storage.from('store-images').createSignedUrl(p.image, 3600); setPreview(signed?.signedUrl ?? ''); }
    else if (data.store.legacy_samples) setPreview(samples.find(s => s.id === p.id)?.image ?? '');
  }
  const fields: [keyof Design, string, boolean?][] = [['storeName','Nombre de la tienda'],['subtitle','Subtítulo'],['announcement','Anuncio'],['heroKicker','Texto pequeño de portada'],['heroTitle','Título de portada'],['heroText','Texto de portada',true],['heroButton','Botón de portada'],['aboutTitle','Título sobre nosotros'],['aboutText','Sobre nosotros',true],['footerText','Pie de página']];
  return <>
    <StoreLink key={data.store.slug} slug={data.store.slug} />
    <section className="mt-8 border-y border-border py-6"><div className="flex flex-wrap items-center gap-4"><h2 className="text-xl font-semibold">Identidad de marca</h2><Button asChild variant="outline" disabled={busy}><label className="cursor-pointer"><Camera />Cambiar logo<input aria-label="Logo de la tienda" type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0]; if (file) void act(async () => { const path = await uploadImage(file, 'store-images', `${storeId}/logo`); const { error } = await supabase.from('stores').update({ logo_path: path }).eq('id', storeId); if (error) throw error; }, 'Logo actualizado'); }} /></label></Button></div>
      <form onSubmit={saveDesign} className="mt-6 grid gap-4 md:grid-cols-2">
        {fields.map(([key,label,long]) => <label key={key} className={`space-y-1 ${long ? 'md:col-span-2' : ''}`}><span>{label}</span>{long ? <textarea maxLength={2000} className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2" value={design[key]} onChange={e => setDesign({ ...design, [key]: e.target.value })} /> : <Input maxLength={200} required={key==='storeName'} value={design[key]} onChange={e => setDesign({ ...design, [key]: e.target.value })} />}</label>)}
        <label className="space-y-1"><span>WhatsApp (código de país y número)</span><Input value={phone} required pattern="[0-9]{8,15}" onChange={e => setPhone(e.target.value)} /></label>
        <label className="space-y-1"><span>Foto de portada</span><Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setHero(e.target.files?.[0] ?? null)} /></label>
        <label className="space-y-1"><span>Tipografía de títulos</span><select className="h-10 w-full rounded-md border border-input bg-background px-3" value={design.displayFont} onChange={e => setDesign({ ...design, displayFont: e.target.value })}>{displayFonts.map(f => <option key={f}>{f}</option>)}</select></label>
        <label className="space-y-1"><span>Tipografía de textos</span><select className="h-10 w-full rounded-md border border-input bg-background px-3" value={design.bodyFont} onChange={e => setDesign({ ...design, bodyFont: e.target.value })}>{bodyFonts.map(f => <option key={f}>{f}</option>)}</select></label>
        {(['primaryColor','secondaryColor'] as const).map((key,i) => <label key={key} className="flex items-center gap-3"><span>{i ? 'Color secundario' : 'Color principal'}</span><input aria-label={i ? 'Color secundario' : 'Color principal'} type="color" className="h-10 w-16 rounded border border-input" value={design[key]} onChange={e => setDesign({ ...design, [key]: e.target.value })} /></label>)}
        <div style={designStyle(design)} className="border-y border-border bg-secondary p-6 md:col-span-2"><p className="break-words font-display text-3xl text-primary">{design.storeName}</p><p className="mt-2">{design.subtitle}</p><p className="mt-2">{design.heroText}</p></div>
        <Button disabled={busy} className="md:col-span-2"><Save />Guardar textos y diseño</Button>
      </form>
    </section>
    <section className="mt-10 border-b border-border pb-8"><h2 className="font-display text-2xl">Categorías</h2><form onSubmit={addCategory} className="mt-4 flex flex-wrap gap-3"><Input aria-label="Nueva categoría" className="max-w-xs" value={categoryName} onChange={e => setCategoryName(e.target.value)} required maxLength={100} /><Button disabled={busy}><Plus />Agregar categoría</Button></form><div className="mt-4 divide-y divide-border">{data.categories.map(c => <div key={c.id} className="flex items-center justify-between gap-3 py-3"><span>{c.label}</span><Button variant="ghost" size="icon" title={`Eliminar ${c.label}`} aria-label={`Eliminar categoría ${c.label}`} disabled={busy || data.products.some(p => p.category===c.id)} onClick={() => { if (window.confirm(`¿Eliminar la categoría ${c.label}?`)) void act(async () => { const { error } = await supabase.from('store_categories').delete().eq('store_id',storeId).eq('id',c.id); if(error) throw new Error('Esta categoría tiene productos asociados.'); }, 'Categoría eliminada'); }}><Trash2 /></Button></div>)}</div></section>
    {attrsOn && <section className="mt-10 border-b border-border pb-8"><h2 className="font-display text-2xl">Ficha técnica</h2><p className="mt-2 text-sm text-muted-foreground">Campos extra de tus productos (marca, garantía, material…). Se muestran en el producto y como filtros.</p><form onSubmit={e=>{e.preventDefault(); const f=fieldName.trim(); if(f&&!productFields.includes(f)) void saveFields([...productFields,f]);}} className="mt-4 flex flex-wrap gap-3"><Input aria-label="Nuevo campo" className="max-w-xs" maxLength={60} required value={fieldName} onChange={e=>setFieldName(e.target.value)} /><Button disabled={busy || productFields.length>=30}><Plus />Agregar campo</Button></form><div className="mt-4 flex flex-wrap gap-2">{productFields.map(f=><span key={f} className="flex items-center gap-1 rounded-full border border-border py-1 pl-3 pr-1 text-sm">{f}<Button size="icon" variant="ghost" className="h-6 w-6" aria-label={`Quitar campo ${f}`} disabled={busy} onClick={()=>void saveFields(productFields.filter(x=>x!==f))}><Trash2 className="h-3 w-3" /></Button></span>)}</div></section>}
    {active.length > 0 && <p className="mt-6 text-sm text-muted-foreground">Módulos activos: {active.map(m => m.label).join(' · ')}</p>}
    <OrdersPanel orders={data.orders} busy={busy} storeName={data.store.name} onStatus={(id, status) => void act(async () => { const { error } = await supabase.rpc('set_store_order_status', { target: storeId, order_id: id, new_status: status }); if (error) throw new Error(error.message); }, 'Pedido actualizado')} />
    <section className="mt-10"><h2 className="font-display text-2xl">Inventario y ventas</h2><p className="mt-2 text-sm text-muted-foreground">Las ventas se cuentan con los pedidos pagados.</p><div className="mt-5 grid gap-4 sm:grid-cols-3">{[['Productos disponibles',data.products.reduce((a,p)=>a+p.stock,0)],['Unidades vendidas',data.sales.reduce((a,s)=>a+s.quantity,0)],['Total vendido',formatCLP(data.sales.reduce((a,s)=>a+s.quantity*s.unit_price,0))]].map(([label,value])=><div key={label} className="border-l-2 border-primary pl-4"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></div>)}</div>
      <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[580px] text-left text-sm"><thead><tr><th className="py-3">Producto</th><th>Stock</th><th>Reservados</th><th>Vendidos</th><th>Última venta</th></tr></thead><tbody className="divide-y divide-border">{data.products.map(p=><tr key={p.id}><td className="py-4">{p.brand} {p.model}</td><td>{p.stock}</td><td>{p.reserved}</td><td>{p.sold}</td><td>{p.last_sold_at ? new Date(p.last_sold_at).toLocaleDateString('es-CL') : '—'}</td></tr>)}</tbody></table></div>
      <h3 className="mt-8 text-lg font-semibold">Historial de ventas</h3><div className="mt-3 divide-y divide-border">{data.sales.length ? data.sales.map(s=><div key={s.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm"><span>{s.product_name} · {s.quantity} unidad(es)</span><span>{formatCLP(s.quantity*s.unit_price)} · {new Date(s.sold_at).toLocaleDateString('es-CL')}</span></div>) : <p className="py-4 text-muted-foreground">Sin ventas registradas.</p>}</div>
    </section>
    <section className="mt-10"><div className="flex flex-wrap justify-between gap-3"><h2 className="font-display text-2xl">Productos</h2>{unique && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={hideSold} onChange={e=>setHideSold(e.target.checked)} />Ocultar vendidos</label>}<Button disabled={!data.categories.length} onClick={()=>{setPhoto(null);setPreview('');setVariants([]);setGallery([]);setAttrs({});setEditing({id:crypto.randomUUID(),brand:'',model:'',size:'',condition:'',price:0,image:'',category:data.categories[0]?.id ?? '',stock:1});}}><Plus />Nuevo producto</Button></div><div className="mt-5 divide-y divide-border">{shown.map(p=><article key={p.id} className="flex flex-wrap items-center gap-3 py-4"><div className="min-w-0 flex-1"><h3 className="break-words font-semibold">{p.brand} {p.model}</h3><p className="text-sm text-muted-foreground">{formatCLP(p.price)} · {unique ? (productStatuses.find(x=>x.id===p.status)?.label ?? 'Disponible') : p.stock ? `${p.stock} disponibles` : 'Agotado'}</p></div>{unique && <select aria-label={`Estado de ${p.model}`} className="h-9 rounded-md border border-input bg-background px-2 text-sm" disabled={busy} value={p.status} onChange={e=>void setStatus(p.id,e.target.value)}>{productStatuses.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select>}<Button variant="outline" onClick={()=>void openProduct(p as unknown as Product)}>Editar</Button><Button size="icon" variant="ghost" aria-label={`Eliminar ${p.model}`} title="Eliminar producto" disabled={busy} onClick={()=>{if(window.confirm(`¿Eliminar ${p.model} del catálogo? Su historial de ventas se conservará.`)) void act(async()=>{const {error}=await supabase.from('store_products').update({deleted:true}).eq('store_id',storeId).eq('id',p.id);if(error)throw error;},'Producto eliminado');}}><Trash2 /></Button></article>)}</div></section>
    <Dialog open={Boolean(editing)} onOpenChange={open=>{if(!open&&!busy)setEditing(null);}}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>Editar producto</DialogTitle></DialogHeader>{editing&&<form onSubmit={saveProduct} className="space-y-4">{unique && <label className="block space-y-1"><span>Condición</span><select className="h-10 w-full rounded-md border border-input bg-background px-3" value={editing.condition} onChange={e=>setEditing({...editing,condition:e.target.value})}><option value="">Sin indicar</option>{[...new Set([...conditions, editing.condition].filter(Boolean))].map(c=><option key={c}>{c}</option>)}</select></label>}{(unique ? ['brand','model','size'] as const : ['brand','model','size','condition'] as const).map((key,i)=><label key={key} className="block space-y-1"><span>{['Marca','Nombre del producto',variantsOn ? 'Detalle (opcional)' : 'Variante / talla','Estado / descripción'][i]}</span><Input required={key==='model'} value={editing[key]} onChange={e=>setEditing({...editing,[key]:e.target.value})} /></label>)}<label className="block space-y-1"><span>Precio (CLP)</span><Input type="number" required min={0} step={1} value={editing.price} onChange={e=>setEditing({...editing,price:Number(e.target.value)})} /></label>{variantsOn && <VariantsEditor axes={axes} value={variants} onChange={setVariants} />}{attrsOn && <AttributesEditor fields={productFields} value={attrs} onChange={setAttrs} />}<label className={`block space-y-1 ${variantsOn && variants.length ? 'hidden' : ''}`}><span>Stock</span><Input type="number" min={0} step={1} required value={editing.stock??1} onChange={e=>setEditing({...editing,stock:Number(e.target.value)})} /></label><label className="block space-y-1"><span>Categoría</span><select className="h-10 w-full rounded-md border border-input bg-background px-3" value={editing.category} onChange={e=>setEditing({...editing,category:e.target.value})}>{data.categories.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label>{photosOn ? <PhotosEditor value={gallery} onChange={setGallery} /> : <label className="block space-y-1"><span>Foto del producto</span><Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0]??null)} />{preview&&!photo&&<img src={preview} alt="Foto actual" className="h-24 w-24 object-cover" />}</label>}<Button disabled={busy} className="w-full"><Save />Guardar producto</Button></form>}</DialogContent></Dialog>
  </>;
}
