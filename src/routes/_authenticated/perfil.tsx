import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { Camera, LogOut, Settings, User } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { accountQuery } from '@/lib/store.queries';
import { uploadImage } from '@/lib/image-upload';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/_authenticated/perfil')({ head: () => pageMeta('Mi perfil', 'Tu identidad y las tiendas asignadas a tu cuenta.'), loader: ({ context }) => context.queryClient.ensureQueryData(accountQuery), component: Profile });
function Profile() {
  const { data } = useSuspenseQuery(accountQuery);
  const [name, setName] = useState(data.profile.display_name);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  useEffect(() => {
    let live = true;
    if (photo) { const url = URL.createObjectURL(photo); setPreview(url); return () => URL.revokeObjectURL(url); }
    if (data.profile.avatar_path) void supabase.storage.from('profile-photos').createSignedUrl(data.profile.avatar_path, 3600).then(({ data: image }) => { if (live) setPreview(image?.signedUrl ?? ''); });
    return () => { live = false; };
  }, [photo, data.profile.avatar_path]);
  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true);
    try {
      const path = photo ? await uploadImage(photo, 'profile-photos', data.profile.id) : data.profile.avatar_path;
      const { error } = await supabase.from('profiles').update({ display_name: name, avatar_path: path }).eq('id', data.profile.id);
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ['account'] }); setPhoto(null); toast.success('Perfil actualizado');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'No se pudo guardar el perfil.'); }
    finally { setBusy(false); }
  }
  async function signOut() { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: '/auth', replace: true }); }
  return <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
    <div className="flex flex-wrap items-center justify-between gap-4"><Button asChild variant="outline"><Link to="/">Volver a la tienda</Link></Button><Button variant="ghost" onClick={signOut}><LogOut />Cerrar sesión</Button></div>
    <h1 className="mt-12 font-brand text-3xl font-bold tracking-tight text-foreground">Mi perfil</h1><p className="mt-2 text-primary">{data.isMaster ? 'Administrador maestro' : data.isAdmin ? 'Administrador de tienda' : 'Cliente'}</p>
    <form onSubmit={save} className="mt-8 max-w-md space-y-6">
      <div className="flex items-center gap-5"><div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">{preview ? <img src={preview} alt="Tu foto de perfil" className="h-full w-full object-cover" /> : <User className="h-10 w-10 text-muted-foreground" />}</div><Button asChild variant="outline"><label className="cursor-pointer"><Camera />Cambiar foto<input aria-label="Foto de perfil" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => setPhoto(e.target.files?.[0] ?? null)} /></label></Button></div>
      <label className="block space-y-2"><span>Nombre</span><Input value={name} onChange={e => setName(e.target.value)} required /></label><Button disabled={busy}>{busy ? 'Guardando…' : 'Guardar perfil'}</Button>
    </form>
    {data.isAdmin && <div className="mt-12 space-y-3 border-t border-border pt-8">
      <h2 className="font-brand text-xl font-bold tracking-tight">{data.stores.length === 1 ? 'Tu tienda asignada' : 'Tus tiendas asignadas'}</h2>
      <div className="flex flex-wrap gap-3">
        {data.stores.map(s => (
          <Button key={s.id} asChild size="lg">
            <Link to="/admin" search={{ storeId: s.id }}><Settings />Administrar {s.name}</Link>
          </Button>
        ))}
      </div>
    </div>}
    {data.isMaster && <div className="mt-6"><Button asChild variant="outline" size="lg"><Link to="/master"><Settings />Panel maestro</Link></Button></div>}
  </main>;
}