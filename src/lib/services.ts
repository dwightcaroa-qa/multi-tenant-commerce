import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import { defaultMoney, formatMoney, usdReference, type StoreMoney } from './currency';

export type Professional = Database['public']['Tables']['store_professionals']['Row'];
export type ServiceSlot = Database['public']['Tables']['store_service_slots']['Row'];
export type Appointment = Database['public']['Tables']['store_appointments']['Row'];
export type AvailableSlot = Database['public']['Functions']['get_service_availability']['Returns'][number];
export const reservationSchema = z.object({ id: z.string().uuid(), professional_name: z.string(), specialty: z.string(), starts_at: z.string(), price: z.number(), whatsapp: z.string() });
export type Reservation = z.infer<typeof reservationSchema>;
export const appointmentLabels: Record<string, string> = { reservada: 'Pendiente de confirmación', confirmada: 'Confirmada', completada: 'Completada', cancelada: 'Cancelada' };
export const appointmentTransitions: Record<string, string[]> = { reservada: ['confirmada', 'cancelada'], confirmada: ['completada', 'cancelada'], completada: [], cancelada: [] };
export function serviceDay(instant: string) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(instant));
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}
export const serviceTime = (instant: string) => {
  const parts = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(instant));
  return `${parts.find(p => p.type === 'hour')?.value ?? ''}:${parts.find(p => p.type === 'minute')?.value ?? ''}`;
};
/** Stable wording on the worker and browser, whose locale punctuation can differ. */
export const serviceDateTime = (instant: string) => {
  const [year, month, day] = serviceDay(instant).split('-');
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return `${Number(day)} de ${months[Number(month) - 1]} de ${year}, ${serviceTime(instant)}`;
};
/** Convert a local Chile calendar choice, not the visitor's device timezone. */
export function chileInstant(day: string, time: string) {
  const target = Date.parse(`${day}T${time}:00Z`);
  let guess = target;
  for (let i = 0; i < 3; i++) {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(guess));
    const v = (type: string) => p.find(x => x.type === type)?.value ?? '';
    const local = Date.parse(`${v('year')}-${v('month')}-${v('day')}T${v('hour')}:${v('minute')}:${v('second')}Z`);
    guess += target - local;
  }
  const result = new Date(guess).toISOString();
  if (serviceDay(result) !== day || serviceTime(result) !== time) throw new Error('Esa hora no existe por el cambio de horario de Chile.');
  return result;
}
export const samplePaths = (value: unknown): string[] => Array.isArray(value) ? value.filter((p): p is string => typeof p === 'string') : [];
export function reservationMessage(r: Reservation, customer: string, storeName: string, storeUrl: string, idea = '', money: StoreMoney = defaultMoney) {
  const ref = usdReference(r.price, money);
  const details = idea.trim() ? `\nIdea o detalle: ${idea.trim()}` : '';
  return `Hola ${storeName}, soy ${customer}. Solicité una cita pendiente de confirmación.\nCódigo: ${r.id}\nProfesional: ${r.professional_name}\nEspecialidad: ${r.specialty}\nHorario: ${serviceDateTime(r.starts_at)} (hora de Chile)\nPrecio: ${formatMoney(r.price, money)}${ref ? ` (${ref})` : ''}${details}\nTienda: ${storeUrl}\nQuiero coordinar la confirmación de mi cita.`;
}