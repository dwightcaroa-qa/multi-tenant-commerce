import { describe, expect, it } from 'vitest';
import { appointmentTransitions, chileInstant, reservationMessage, serviceDay, serviceTime, serviceDateTime } from '@/lib/services';

describe('Citas de servicios', () => {
  it('keeps requests pending until the store confirms or cancels', () => {
    expect(appointmentTransitions['reservada']).toEqual(['confirmada', 'cancelada']);
    expect(appointmentTransitions['reservada']).not.toContain('completada');
  });
  it('allows completing or cancelling confirmed appointments only', () => {
    expect(appointmentTransitions['confirmada']).toEqual(['completada', 'cancelada']);
    expect(appointmentTransitions['cancelada']).toEqual([]);
    expect(appointmentTransitions['completada']).toEqual([]);
  });
  it('preserves the Chile day and time across summer and winter', () => {
    expect(chileInstant('2027-01-20', '10:30')).toBe('2027-01-20T13:30:00.000Z');
    expect(chileInstant('2027-07-20', '10:30')).toBe('2027-07-20T14:30:00.000Z');
    expect(serviceDay('2027-01-21T01:30:00Z')).toBe('2027-01-20');
    expect(serviceTime('2027-01-21T01:30:00Z')).toBe('22:30');
    expect(serviceDateTime('2027-01-20T13:30:00Z')).toBe('20 de enero de 2027, 10:30');
  });
  it('includes the chosen professional, appointment, price and tenant link without claiming confirmation', () => {
    const message = reservationMessage({ id: 'reservation', professional_name: 'Profesional de prueba', specialty: 'Especialidad de prueba', starts_at: '2027-01-20T13:30:00Z', price: 12000, whatsapp: '' }, 'Cliente de prueba', 'Local de prueba', 'https://shopeeclik.lovable.app/tienda/local-prueba');
    expect(message).toContain('pendiente de confirmación');
    expect(message).toContain('Profesional: Profesional de prueba');
    expect(message).toContain('Especialidad: Especialidad de prueba');
    expect(message).toContain('10:30');
    expect(message).toContain('12.000');
    expect(message).toContain('/tienda/local-prueba');
  });
  it('includes the tattoo idea or service details in the WhatsApp summary', () => {
    const message = reservationMessage({ id: 'reservation', professional_name: 'Artista', specialty: 'Fine line', starts_at: '2027-01-20T13:30:00Z', price: 12000, whatsapp: '' }, 'Cliente', 'Cromatic', 'https://shopeeclik.lovable.app/tienda/cromatic', '  Flor fina en el antebrazo  ');
    expect(message).toContain('Idea o detalle: Flor fina en el antebrazo');
    expect(message).not.toContain('  Flor fina');
  });
});