import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { UserRound, CalendarDays, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { supabase } from '@/integrations/supabase/client';
import { formatCLP } from '@/lib/products';
import { reservationMessage, reservationSchema, samplePaths, serviceDay, serviceTime, serviceDateTime, type Professional, type AvailableSlot, type Reservation } from '@/lib/services';
import { PUBLISHED_STOREFRONT_ORIGIN, storefrontUrl } from '@/lib/store-address';
import { ServiceDatePicker } from './ServiceDatePicker';

export function ServiceShowcase({ storeId, storeName, slug, professionals, slots, images }: { storeId: string; storeName: string; slug: string; professionals: Professional[]; slots: AvailableSlot[]; images: Record<string, string> }) {
  const [specialty, setSpecialty] = useState('');
  const [selected, setSelected] = useState<Professional | null>(null);
  const [date, setDate] = useState<Date>();
  const [slot, setSlot] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [done, setDone] = useState<Reservation | null>(null);
  const [origin, setOrigin] = useState(PUBLISHED_STOREFRONT_ORIGIN);
  useEffect(() => setOrigin(window.location.origin), []);
  const query = useQueryClient();
  const save = useMutation({ mutationFn: async () => {
    const { data, error } = await supabase.rpc('reserve_service_slot', { target: storeId, selected_slot: slot, buyer_name: name.trim(), buyer_phone: phone.replace(/\D/g, '') });
    if (error) throw new Error(error.message.includes('Horario') ? 'Ese horario ya no está disponible. Elige otro turno.' : 'No pudimos guardar la solicitud. Revisa tus datos e intenta de nuevo.');
    return reservationSchema.parse(data);
  }, onSuccess: r => { setDone(r); void query.invalidateQueries({ queryKey: ['catalog', slug] }); void query.invalidateQueries({ queryKey: ['admin-store', storeId] }); }, onError: e => { toast.error(e.message); void query.invalidateQueries({ queryKey: ['catalog', slug] }); } });
  const selectedSlots = slots.filter(s => s.professional_id === selected?.id);
  const daySlots = selectedSlots.filter(s => serviceDay(s.starts_at) === (date ? format(date, 'yyyy-MM-dd') : ''));
  const specialties = [...new Set(professionals.map(p => p.specialty).filter(Boolean))];
  const message = done ? reservationMessage(done, name, storeName, storefrontUrl(origin, slug)) : '';
  return <section id="servicios" className="mx-auto max-w-7xl px-4 py-14 font-brand sm:px-6">
    <div className="mb-8 max-w-2xl"><p className="text-xs font-bold uppercase tracking-widest text-brand-700">Profesionales y agenda</p><h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Encuentra tu próximo servicio</h2><p className="mt-3 text-muted-foreground">Elige un profesional y un horario. El local confirmará tu cita por WhatsApp.</p></div>
    <div className="mb-8 flex flex-wrap gap-2" aria-label="Filtrar por especialidad"><Button variant="outline" className={specialty === '' ? 'h-11 bg-brand-100 text-brand-700' : 'h-11'} aria-pressed={!specialty} onClick={() => setSpecialty('')}>Todas las especialidades</Button>{specialties.map(s => <Button variant="outline" className={specialty === s ? 'h-11 bg-brand-100 text-brand-700' : 'h-11'} key={s} aria-pressed={specialty === s} onClick={() => setSpecialty(s)}>{s}</Button>)}</div>
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{professionals.filter(p => !specialty || p.specialty === specialty).map(p => {
      const next = slots.find(s => s.professional_id === p.id);
      return <article key={p.id} className="min-w-0 rounded-2xl border border-border bg-card p-6 shadow-sm"><div className="flex items-center gap-4">{images[p.photo] ? <img src={images[p.photo]} alt={p.name} width={80} height={80} loading="lazy" className="size-20 shrink-0 rounded-full object-cover" /> : <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-muted"><UserRound aria-hidden="true" /></div>}<div className="min-w-0"><h3 className="break-words text-xl font-bold">{p.name}</h3><p className="mt-1 break-words text-sm font-medium text-brand-700">{p.specialty}</p></div></div>
        {p.bio && <p className="mt-4 whitespace-pre-line text-sm text-muted-foreground">{p.bio}</p>}
        {samplePaths(p.samples).length > 0 && <div className="mt-5 grid grid-cols-3 gap-2">{samplePaths(p.samples).map((path, i) => images[path] ? <a key={path} href={images[path]} target="_blank" rel="noopener noreferrer" aria-label={`Ver muestra ${i + 1} de ${p.name}`}><img src={images[path]} alt={`Trabajo de ${p.name}, muestra ${i + 1}`} width={200} height={200} loading="lazy" className="aspect-square w-full rounded-lg object-cover" /></a> : null)}</div>}
        <p className="mt-5 font-semibold">{formatCLP(p.price)} <span className="text-sm font-normal text-muted-foreground">· {p.duration_minutes} min</span></p><p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground"><CalendarDays className="mt-0.5 size-4 shrink-0" />{next ? `Próximo: ${serviceDateTime(next.starts_at)}` : 'Sin horarios publicados por ahora'}</p>
        <Button variant="outline" className="mt-5 h-11 w-full" disabled={!next} onClick={() => { setSelected(p); setDate(undefined); setSlot(''); setDone(null); }}>Agendar con {p.name}</Button>
      </article>;
    })}</div>
    {professionals.length === 0 && <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">El local aún no publica sus profesionales y horarios.</p>}
    <Dialog open={Boolean(selected)} onOpenChange={open => { if (!open && !save.isPending) setSelected(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{done ? 'Solicitud guardada' : `Agendar con ${selected?.name ?? ''}`}</DialogTitle><DialogDescription>{done ? 'El turno está bloqueado mientras el local confirma o cancela tu solicitud.' : 'Horarios en hora de Chile. Tu cita quedará pendiente de confirmación del local.'}</DialogDescription></DialogHeader>
      {done ? <div className="space-y-4"><p>{done.professional_name} · {serviceDateTime(done.starts_at)}</p><p className="text-sm text-muted-foreground">Código: {done.id}</p>{done.whatsapp ? <Button asChild className="h-11 w-full bg-whatsapp text-on-whatsapp hover:bg-whatsapp/90"><a href={`https://wa.me/${done.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />Coordinar por WhatsApp</a></Button> : <p>El local aún no tiene WhatsApp configurado. Tu solicitud quedó guardada.</p>}<Button variant="outline" className="h-11 w-full" onClick={async () => { try { await navigator.clipboard.writeText(message); toast.success('Solicitud copiada'); } catch { toast.error('No pudimos copiar la solicitud.'); } }}><Copy />Copiar solicitud</Button></div> : <form className="space-y-4" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
        <ServiceDatePicker date={date} onChange={d => { setDate(d); setSlot(''); }} days={[...new Set(selectedSlots.map(s => serviceDay(s.starts_at)))]} />
        <label className="block space-y-1 text-sm">Hora disponible<select aria-label="Hora disponible" required value={slot} onChange={e => setSlot(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3"><option value="">Selecciona una hora</option>{daySlots.map(s => <option key={s.id} value={s.id}>{serviceTime(s.starts_at)}</option>)}</select></label>
        {date && daySlots.length === 0 && <p className="text-sm text-muted-foreground">No quedan turnos para esta fecha. Elige otra fecha.</p>}
        <label className="block space-y-1 text-sm">Tu nombre<Input required maxLength={120} value={name} onChange={e => setName(e.target.value)} /></label><label className="block space-y-1 text-sm">Tu WhatsApp (con código de país)<Input required inputMode="tel" pattern="[+0-9 ()-]{8,25}" maxLength={25} value={phone} onChange={e => setPhone(e.target.value)} /></label>
        <p className="text-sm font-semibold">{formatCLP(selected?.price ?? 0)} · {selected?.duration_minutes} min</p><Button type="submit" disabled={!slot || save.isPending} className="h-11 w-full">{save.isPending ? 'Guardando…' : 'Solicitar cita'}</Button>
      </form>}
    </DialogContent></Dialog>
  </section>;
}