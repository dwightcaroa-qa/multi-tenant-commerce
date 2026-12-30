import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Plus, Pencil, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { uploadImage } from '@/lib/image-upload';
import { appointmentLabels, appointmentTransitions, chileInstant, samplePaths, serviceDateTime, type Appointment, type Professional, type ServiceSlot } from '@/lib/services';
import { defaultMoney, formatMoney, priceFromInput, priceStep, priceToInput, type StoreMoney } from '@/lib/currency';
import { ServiceDatePicker } from './ServiceDatePicker';
import { cleanSocials, socialLabels, socialPlaceholders } from '@/lib/social-links';

type Draft = { id?: string; name: string; specialty: string; bio: string; price: number; duration_minutes: number; photo: string; samples: string[]; active: boolean; instagram: string; tiktok: string };
export function ServiceAdmin({ storeId, slug, professionals, slots, appointments, images, money = defaultMoney }: { money?: StoreMoney; storeId: string; slug: string; professionals: Professional[]; slots: ServiceSlot[]; appointments: Appointment[]; images: Record<string, string> }) {
  const query = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [samples, setSamples] = useState<File[]>([]);
  const [professionalId, setProfessionalId] = useState('');
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const refresh = () => { void query.invalidateQueries({ queryKey: ['admin-store', storeId] }); void query.invalidateQueries({ queryKey: ['catalog', slug] }); void query.invalidateQueries({ queryKey: ['store-directory'] }); };
  const mutation = useMutation({ mutationFn: async (work: () => Promise<void>) => work(), onSuccess: () => { refresh(); toast.success('Cambios guardados'); }, onError: e => toast.error(e.message) });
  const run = (work: () => Promise<void>) => mutation.mutate(work);
  function edit(p?: Professional) {
    setPhoto(null); setSamples([]);
    setDraft(p ? { ...p, samples: samplePaths(p.samples) } : { name: '', specialty: '', bio: '', price: 0, duration_minutes: 60, photo: '', samples: [], active: true, instagram: '', tiktok: '' });
  }
  async function saveProfile() {
    if (!draft) return;
    if (draft.samples.length + samples.length > 6) throw new Error('Puedes guardar hasta 6 muestras.');
    const socials = cleanSocials({ instagram: draft.instagram, tiktok: draft.tiktok });
    const image = photo ? await uploadImage(photo, 'store-images', `${storeId}/professionals`) : draft.photo;
    const paths = [...draft.samples];
    for (const file of samples) paths.push(await uploadImage(file, 'store-images', `${storeId}/professionals`));
    const { id, ...values } = draft;
    const row = { ...values, name: values.name.trim(), specialty: values.specialty.trim(), store_id: storeId, photo: image, samples: paths, ...socials };
    const result = id ? await supabase.from('store_professionals').update(row).eq('store_id', storeId).eq('id', id) : await supabase.from('store_professionals').insert(row);
    if (result.error) throw new Error('No pudimos guardar el profesional. Revisa los datos y tu acceso.');
    setDraft(null);
  }
  const visibleAppointments = appointments.filter(a => showHistory || !['cancelada', 'completada'].includes(a.status));
  return <div className="space-y-6">
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6"><div className="flex flex-wrap justify-between gap-4"><div><h2 className="text-2xl font-bold">Profesionales y servicios</h2><p className="mt-1 text-sm text-muted-foreground">Edita perfiles, especialidades, precio del servicio y muestras de trabajos.</p></div><Button className="h-11" onClick={() => edit()}><Plus />Nuevo profesional</Button></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">{professionals.map(p => <article key={p.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-border p-4">{images[p.photo] ? <img src={images[p.photo]} alt={p.name} width={56} height={56} className="size-14 shrink-0 rounded-full object-cover" /> : <UserRound className="size-10 shrink-0 text-muted-foreground" />}<div className="min-w-0 flex-1"><h3 className="break-words font-semibold">{p.name}</h3><p className="break-words text-sm text-muted-foreground">{p.specialty} · {formatMoney(p.price, money)} · {p.active ? 'Visible' : 'Oculto'}</p></div><Button variant="outline" size="icon" className="size-11 shrink-0" aria-label={`Editar profesional ${p.name}`} onClick={() => edit(p)}><Pencil /></Button></article>)}</div>
      {professionals.length === 0 && <p className="mt-6 text-muted-foreground">Agrega el primer profesional para publicar horarios.</p>}
    </section>
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6"><h2 className="text-2xl font-bold">Disponibilidad y horarios</h2><p className="mt-1 text-sm text-muted-foreground">Publica turnos concretos en hora de Chile. La duración viene del perfil del profesional.</p>
      <form className="mt-5 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={e => { e.preventDefault(); run(async () => {
        const p = professionals.find(p => p.id === professionalId);
        if (!p || !date) throw new Error('Selecciona un profesional y una fecha.');
        const start = chileInstant(format(date, 'yyyy-MM-dd'), time);
        const end = new Date(Date.parse(start) + p.duration_minutes * 60000).toISOString();
        const { error } = await supabase.from('store_service_slots').insert({ store_id: storeId, professional_id: p.id, starts_at: start, ends_at: end });
        if (error) throw new Error(error.message.includes('intervalo') ? 'Ese turno se cruza con otro horario del profesional.' : 'No pudimos publicar el horario. Revisa que sea futuro y no se cruce con otro.');
        setTime('');
      }); }}>
        <label className="space-y-1 text-sm">Profesional<select aria-label="Profesional para el horario" required value={professionalId} onChange={e => setProfessionalId(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3"><option value="">Selecciona profesional</option>{professionals.filter(p => p.active).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><div><p className="mb-1 text-sm">Fecha del turno</p><ServiceDatePicker date={date} onChange={setDate} /></div><label className="space-y-1 text-sm">Hora de inicio<Input type="time" required value={time} onChange={e => setTime(e.target.value)} /></label><Button variant="outline" className="h-11" type="submit" disabled={mutation.isPending || !date}>Publicar horario</Button>
      </form>
      <div className="mt-6 space-y-2">{slots.filter(s => s.enabled && Date.parse(s.starts_at) > Date.now()).map(s => {
        const taken = appointments.some(a => a.slot_id === s.id && a.status !== 'cancelada');
        return <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted p-3 text-sm"><span>{professionals.find(p => p.id === s.professional_id)?.name} · {serviceDateTime(s.starts_at)} · {taken ? 'Con solicitud / cita' : 'Libre'}</span><Button variant="outline" className="h-11" disabled={taken || mutation.isPending} onClick={() => run(async () => { const { error } = await supabase.from('store_service_slots').update({ enabled: false }).eq('store_id', storeId).eq('id', s.id); if (error) throw new Error('No se pudo retirar el horario. Puede tener una reserva.'); })}>Retirar horario</Button></div>;
      })}</div>
    </section>
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6"><div className="flex flex-wrap justify-between gap-3"><div><h2 className="text-2xl font-bold">Solicitudes y citas</h2><p className="mt-1 text-sm text-muted-foreground">Una solicitud bloquea el turno hasta confirmar o cancelar. Coordina con el cliente por WhatsApp.</p></div><Button variant="outline" className="h-11" onClick={() => setShowHistory(!showHistory)}>{showHistory ? 'Ver solo pendientes y confirmadas' : 'Ver historial de citas'}</Button></div>
      <div className="mt-6 divide-y divide-border">{visibleAppointments.map(a => <article key={a.id} className="py-5"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{a.customer_name} · {a.professional_name}</h3><p className="mt-1 text-sm">{serviceDateTime(a.starts_at)} · {a.specialty}</p><p className="mt-1 text-sm text-muted-foreground">{appointmentLabels[a.status]} · {formatMoney(a.price, money)} · +{a.customer_phone}</p></div></div><div className="mt-3 flex flex-wrap gap-2"><Button asChild className="h-11 bg-whatsapp text-on-whatsapp hover:bg-whatsapp/90"><a href={`https://wa.me/${a.customer_phone}?text=${encodeURIComponent(`Hola ${a.customer_name}, te escribimos por tu cita con ${a.professional_name} del ${serviceDateTime(a.starts_at)}.`)}`} target="_blank" rel="noopener noreferrer">WhatsApp del cliente</a></Button>{(appointmentTransitions[a.status] ?? []).map(status => <Button variant="outline" className="h-11" key={status} disabled={mutation.isPending} onClick={() => {
        if (status === 'cancelada' && !window.confirm('¿Cancelar esta cita y liberar el turno?')) return;
        run(async () => { const { error } = await supabase.rpc('set_service_appointment_status', { target: storeId, appointment_id: a.id, new_status: status }); if (error) throw new Error('No se pudo cambiar el estado de la cita.'); });
      }}>{status === 'confirmada' ? 'Confirmar cita' : status === 'completada' ? 'Marcar completada' : 'Cancelar cita'}</Button>)}</div></article>)}</div>{visibleAppointments.length === 0 && <p className="mt-6 text-muted-foreground">No hay solicitudes ni citas en esta vista.</p>}
    </section>
    <Dialog open={Boolean(draft)} onOpenChange={open => { if (!open && !mutation.isPending) setDraft(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{draft?.id ? 'Editar profesional' : 'Nuevo profesional'}</DialogTitle><DialogDescription>Publica información real y hasta seis fotos de muestras. Las fotos se guardan de forma privada.</DialogDescription></DialogHeader>{draft && <form className="space-y-4" onSubmit={e => { e.preventDefault(); run(saveProfile); }}>
      <label className="block space-y-1 text-sm">Nombre del profesional<Input required maxLength={120} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></label><label className="block space-y-1 text-sm">Especialidad / rol<Input required maxLength={120} value={draft.specialty} onChange={e => setDraft({ ...draft, specialty: e.target.value })} /></label><label className="block space-y-1 text-sm">Descripción<textarea maxLength={2000} className="min-h-24 w-full rounded-md border border-input bg-background p-3" value={draft.bio} onChange={e => setDraft({ ...draft, bio: e.target.value })} /></label>
      <div className="grid grid-cols-2 gap-4"><label className="space-y-1 text-sm">Precio del servicio ({money.currency})<Input type="number" required min={0} step={priceStep(money)} value={priceToInput(draft.price, money)} onChange={e => setDraft({ ...draft, price: priceFromInput(Number(e.target.value), money) })} /></label><label className="space-y-1 text-sm">Duración (minutos)<Input type="number" required min={5} max={480} step={1} value={draft.duration_minutes} onChange={e => setDraft({ ...draft, duration_minutes: Number(e.target.value) })} /></label></div>
      <fieldset className="space-y-3"><legend className="text-sm font-semibold">Redes sociales (opcional)</legend><div className="grid gap-4 sm:grid-cols-2">{(['instagram', 'tiktok'] as const).map(network => <label key={network} className="block space-y-1 text-sm">{socialLabels[network]} del profesional<Input maxLength={200} autoCapitalize="none" placeholder={socialPlaceholders[network]} value={draft[network]} onChange={e => setDraft({ ...draft, [network]: e.target.value })} /></label>)}</div></fieldset>
      <label className="block space-y-1 text-sm">Foto de perfil<Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setPhoto(e.target.files?.[0] ?? null)} /></label>{images[draft.photo] && <img src={images[draft.photo]} alt="Foto actual del profesional" width={80} height={80} className="size-20 rounded-full object-cover" />}<label className="block space-y-1 text-sm">Fotos de trabajos / muestras<Input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => setSamples(Array.from(e.target.files ?? []))} /></label><p className="text-xs text-muted-foreground">{draft.samples.length + samples.length} de 6 muestras</p><div className="flex flex-wrap gap-2">{draft.samples.map((p, i) => <Button key={p} variant="outline" type="button" className="h-11" onClick={() => setDraft({ ...draft, samples: draft.samples.filter(x => x !== p) })}>Quitar muestra {i + 1}</Button>)}</div>
      <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={draft.active} onChange={e => setDraft({ ...draft, active: e.target.checked })} />Visible en la tienda</label><Button type="submit" className="h-11 w-full" disabled={mutation.isPending}>{mutation.isPending ? 'Guardando…' : 'Guardar profesional'}</Button>
    </form>}</DialogContent></Dialog>
  </div>;
}