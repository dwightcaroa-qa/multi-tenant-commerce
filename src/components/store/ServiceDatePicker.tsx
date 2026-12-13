import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export function ServiceDatePicker({ date, onChange, days }: { date: Date | undefined; onChange: (date: Date | undefined) => void; days?: string[] }) {
  return <Popover><PopoverTrigger asChild><Button variant="outline" className="h-11 w-full justify-start" aria-label="Seleccionar fecha"><CalendarDays />{date ? format(date, 'PPP', { locale: es }) : 'Seleccionar fecha'}</Button></PopoverTrigger>
    <PopoverContent className="z-[60] w-auto p-0 data-[state=open]:animate-none" align="start"><Calendar mode="single" locale={es} labels={{ labelNext: () => 'Mes siguiente', labelPrevious: () => 'Mes anterior', labelNav: () => 'Navegación del calendario', labelDayButton: d => format(d, 'EEEE, d \u0027de\u0027 MMMM \u0027de\u0027 yyyy', { locale: es }) }} selected={date} onSelect={onChange} className="pointer-events-auto [--cell-size:2.75rem]" disabled={day => days ? !days.includes(format(day, 'yyyy-MM-dd')) : format(day, 'yyyy-MM-dd') < format(new Date(), 'yyyy-MM-dd')} /></PopoverContent>
  </Popover>;
}