import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { CalendarDays, Copy, ImageIcon, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { supabase } from '@/integrations/supabase/client';
import { defaultMoney, formatMoney, usdReference, type StoreMoney } from '@/lib/currency';
import { reservationMessage, reservationSchema, samplePaths, serviceDay, serviceTime, serviceDateTime, type Professional, type AvailableSlot, type Reservation } from '@/lib/services';
import { PUBLISHED_STOREFRONT_ORIGIN, storefrontUrl } from '@/lib/store-address';
import { ServiceDatePicker } from './ServiceDatePicker';
import { SocialLinks } from './SocialLinks';

export function ServiceShowcase({ storeId, storeName, slug, professionals, slots, images, money = defaultMoney }: { money?: StoreMoney; storeId: string; storeName: string; slug: string; professionals: Professional[]; slots: AvailableSlot[]; images: Record<string, string> }) {
  const [specialty, setSpecialty] = useState('');
  const [selected, setSelected] = useState<Professional | null>(null);
  const [date, setDate] = useState<Date>();
  const [slot, setSlot] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [idea, setIdea] = useState('');
  const [done, setDone] = useState<Reservation | null>(null);
  const [origin, setOrigin] = useState(PUBLISHED_STOREFRONT_ORIGIN);
  useEffect(() => setOrigin(window.location.origin), []);
  const query = useQueryClient();
  const save = useMutation({ mutationFn: async () => {
    const { data, error } = await supabase.rpc('reserve_service_slot', { target: storeId, selected_slot: slot, buyer_name: name.trim(), buyer_phone: phone.replace(/\D/g, '') });
    if (error) throw new Error(error.message.includes('Horario') ? 'Ese horario ya no está disponible. Elige otro turno.' : 'No pudimos guardar la solicitud. Revisa tus datos e intenta de nuevo.');
    return reservationSchema.parse(data);
  }, onSuccess: r => {
    setDone(r);
    const text = reservationMessage(r, name.trim(), storeName, storefrontUrl(origin, slug), idea.trim(), money);
    if (r.whatsapp) window.open(`https://wa.me/${r.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    void query.invalidateQueries({ queryKey: ['catalog', slug] });
    void query.invalidateQueries({ queryKey: ['admin-store', storeId] });
  }, onError: e => { toast.error(e.message); void query.invalidateQueries({ queryKey: ['catalog', slug] }); } });
  const selectedSlots = slots.filter(s => s.professional_id === selected?.id);
  const daySlots = selectedSlots.filter(s => serviceDay(s.starts_at) === (date ? format(date, 'yyyy-MM-dd') : ''));
  const specialties = [...new Set(professionals.map(p => p.specialty).filter(Boolean))];
  const message = done ? reservationMessage(done, name.trim(), storeName, storefrontUrl(origin, slug), idea.trim(), money) : '';
  const openProfessional = (professional: Professional) => {
    setSelected(professional);
    setDate(undefined);
    setSlot('');
    setIdea('');
    setDone(null);
  };

  return <section id="servicios" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 font-brand sm:px-6 md:py-20">
    <div className="mb-8 max-w-2xl"><p className="text-xs font-bold uppercase tracking-widest text-brand-700">Artistas y profesionales</p><h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Elige con quién agendar</h2><p className="mt-3 text-muted-foreground">Conoce su trabajo, revisa su disponibilidad y solicita una cita. El local la confirmará por WhatsApp.</p></div>
    <div className="mb-8 flex flex-wrap gap-2" aria-label="Filtrar por especialidad"><Button variant="outline" className={specialty === '' ? 'h-11 bg-brand-100 text-brand-700' : 'h-11'} aria-pressed={!specialty} onClick={() => setSpecialty('')}>Todas las especialidades</Button>{specialties.map(s => <Button variant="outline" className={specialty === s ? 'h-11 bg-brand-100 text-brand-700' : 'h-11'} key={s} aria-pressed={specialty === s} onClick={() => setSpecialty(s)}>{s}</Button>)}</div>
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{professionals.filter(p => !specialty || p.specialty === specialty).map(p => {
      const next = slots.find(s => s.professional_id === p.id);
      return <article key={p.id} onClick={() => openProfessional(p)} className="group min-w-0 cursor-pointer overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
        <div className="aspect-[4/5] overflow-hidden bg-muted">{images[p.photo] ? <img src={images[p.photo]} alt={`Foto de ${p.name}`} width={640} height={800} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-[1.02]" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><UserRound className="size-16" aria-hidden="true" /></div>}</div>
        <div className="p-5"><h3 className="break-words text-2xl font-bold tracking-tight">{p.name}</h3><p className="mt-1 break-words text-sm font-medium text-brand-700">{p.specialty}</p><SocialLinks owner={p.name} links={p} className="mt-3" />
          <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground"><CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden="true" /><span>{next ? `Próxima disponibilidad: ${serviceDateTime(next.starts_at)}` : 'Sin horarios publicados por ahora'}</span></p>
          <Button variant="outline" className="mt-5 h-11 w-full" onClick={event => { event.stopPropagation(); openProfessional(p); }}>Ver portafolio y agendar</Button>
        </div>
      </article>;
    })}</div>
    {professionals.length === 0 && <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">El local aún no publica sus profesionales y horarios.</p>}

    <Dialog open={Boolean(selected)} onOpenChange={open => { if (!open && !save.isPending) setSelected(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl"><DialogHeader><DialogTitle>{done ? 'Solicitud guardada' : `Portafolio y agenda de ${selected?.name ?? ''}`}</DialogTitle><DialogDescription>{done ? 'El turno está bloqueado mientras el local confirma o cancela tu solicitud. Si WhatsApp no se abrió, usa el botón de abajo.' : 'Revisa sus trabajos y elige un horario en hora de Chile. Tu cita quedará pendiente de confirmación.'}</DialogDescription></DialogHeader>
      {done ? <div className="space-y-4"><p>{done.professional_name} · {serviceDateTime(done.starts_at)}</p>{idea.trim() && <p className="whitespace-pre-line break-words text-sm text-muted-foreground">Tu idea: {idea.trim()}</p>}<p className="break-all text-sm text-muted-foreground">Código: {done.id}</p>{done.whatsapp ? <Button asChild className="h-11 w-full bg-whatsapp text-on-whatsapp hover:bg-whatsapp/90"><a href={`https://wa.me/${done.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />Coordinar por WhatsApp</a></Button> : <p>El local aún no tiene WhatsApp configurado. Tu solicitud quedó guardada.</p>}<Button variant="outline" className="h-11 w-full" onClick={async () => { try { await navigator.clipboard.writeText(message); toast.success('Solicitud copiada'); } catch { toast.error('No pudimos copiar la solicitud.'); } }}><Copy />Copiar solicitud</Button></div> : <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="portfolio-title" className="min-w-0"><p className="text-xs font-bold uppercase tracking-widest text-brand-700">01 · Portafolio</p><h3 id="portfolio-title" className="mt-2 text-xl font-bold">Trabajos de {selected?.name}</h3>{selected?.bio && <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{selected.bio}</p>}{selected && <SocialLinks owner={selected.name} links={selected} className="mt-4" />}
          {selected && samplePaths(selected.samples).some(path => images[path]) ? <div className="mt-5 grid grid-cols-2 gap-3">{samplePaths(selected.samples).map((path, i) => images[path] ? <a key={path} href={images[path]} target="_blank" rel="noopener noreferrer" aria-label={`Ampliar trabajo ${i + 1} de ${selected.name}`} className="overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"><img src={images[path]} alt={`Trabajo de ${selected.name}, muestra ${i + 1}`} width={480} height={600} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-300 hover:scale-[1.02]" /></a> : null)}</div> : <div className="mt-5 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground"><ImageIcon className="mb-3 size-8" aria-hidden="true" />Este profesional aún no publica fotos de sus trabajos.</div>}
        </section>
        <section aria-labelledby="booking-title" className="min-w-0"><p className="text-xs font-bold uppercase tracking-widest text-brand-700">02 · Agenda y reserva</p><h3 id="booking-title" className="mt-2 text-xl font-bold">Solicita tu cita</h3>
          <form className="mt-5 space-y-4" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
            <ServiceDatePicker date={date} onChange={d => { setDate(d); setSlot(''); }} days={[...new Set(selectedSlots.map(s => serviceDay(s.starts_at)))]} />
            <label className="block space-y-1 text-sm">Hora disponible<select aria-label="Hora disponible" required disabled={!date || daySlots.length === 0} value={slot} onChange={e => setSlot(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3 disabled:cursor-not-allowed disabled:opacity-50"><option value="">Selecciona una hora</option>{daySlots.map(s => <option key={s.id} value={s.id}>{serviceTime(s.starts_at)}</option>)}</select></label>
            {selectedSlots.length === 0 ? <p className="text-sm text-muted-foreground">No hay horarios publicados. Puedes revisar el portafolio y volver a consultar más adelante.</p> : date && daySlots.length === 0 ? <p className="text-sm text-muted-foreground">No quedan turnos para esta fecha. Elige otra fecha.</p> : null}
            <label className="block space-y-1 text-sm">Tu nombre<Input required autoComplete="name" maxLength={120} value={name} onChange={e => setName(e.target.value)} /></label>
            <label className="block space-y-1 text-sm">Tu WhatsApp (con código de país)<Input required autoComplete="tel" inputMode="tel" pattern="[+0-9 ()-]{8,25}" maxLength={25} value={phone} onChange={e => setPhone(e.target.value)} /></label>
            <label className="block space-y-1 text-sm">¿Qué te gustaría hacerte? <span className="text-muted-foreground">(opcional)</span><Textarea maxLength={500} value={idea} onChange={e => setIdea(e.target.value)} placeholder="Cuéntanos tu idea, la zona del tatuaje o el estilo que buscas" className="min-h-24 resize-y" /></label>
            <p className="text-sm font-semibold">{formatMoney(selected?.price ?? 0, money)} · {selected?.duration_minutes} min{usdReference(selected?.price ?? 0, money) && <span className="block text-xs font-normal text-muted-foreground">{usdReference(selected?.price ?? 0, money)}</span>}</p><Button type="submit" disabled={!slot || save.isPending} className="h-11 w-full">{save.isPending ? 'Guardando…' : 'Solicitar cita y abrir WhatsApp'}</Button>
          </form>
        </section>
      </div>}
    </DialogContent></Dialog>
  </section>;
}
