import { describe, expect, it } from 'vitest';
import { cleanMoney, countryDefaults, formatMoney, priceFromInput, priceToInput, storeMoney, usdReference } from '@/lib/currency';

describe('monedas por tienda', () => {
  it('usa CLP cuando la tienda no tiene moneda definida', () => {
    expect(storeMoney({})).toEqual({ currency: 'CLP', usdReference: false, usdRate: 0 });
    expect(storeMoney(null).currency).toBe('CLP');
    expect(formatMoney(19990)).toBe('$19.990');
  });
  it('formatea cada moneda con su estilo', () => {
    expect(formatMoney(1990, storeMoney({ currency: 'EUR' }))).toBe('19,90 €');
    expect(formatMoney(1250, storeMoney({ currency: 'VES' }))).toBe('Bs. 1.250');
    expect(formatMoney(1990, storeMoney({ currency: 'USD' }))).toBe('$19.90 USD');
  });
  it('asigna la moneda por país y activa la referencia en Venezuela', () => {
    expect(countryDefaults('CL')).toEqual({ country: 'CL', currency: 'CLP', usdReference: 'no' });
    expect(countryDefaults('ES').currency).toBe('EUR');
    expect(countryDefaults('VE')).toEqual({ country: 'VE', currency: 'VES', usdReference: 'si' });
    expect(storeMoney({ country: 'VE', currency: 'VES' }).usdReference).toBe(true);
    expect(storeMoney({ country: 'VE', currency: 'VES', usdReference: 'no' }).usdReference).toBe(false);
  });
  it('calcula la referencia en USD solo para mostrarla', () => {
    const money = storeMoney({ currency: 'VES', usdReference: 'si', usdRate: '52,08' });
    expect(usdReference(1250, money)).toBe('≈ $24 USD · Ref.');
    expect(usdReference(1250, { ...money, usdRate: 0 })).toBe('');
    expect(usdReference(1250, { ...money, usdReference: false })).toBe('');
    expect(usdReference(1990, storeMoney({ currency: 'USD', usdReference: 'si', usdRate: '1' }))).toBe('');
    expect(usdReference(1990, storeMoney({ currency: 'EUR', usdReference: 'si', usdRate: '0.92' }))).toBe('≈ $22 USD · Ref.');
  });
  it('convierte el precio escrito sin perder céntimos', () => {
    const eur = storeMoney({ currency: 'EUR' });
    expect(priceFromInput(19.9, eur)).toBe(1990);
    expect(priceToInput(1990, eur)).toBe(19.9);
    expect(priceFromInput(19990)).toBe(19990);
  });
  it('rechaza una tasa inválida y apaga la referencia en tiendas en USD', () => {
    expect(() => cleanMoney({ country: 'VE', currency: 'VES', usdReference: 'si', usdRate: 'abc' })).toThrow('tasa de cambio');
    expect(cleanMoney({ country: 'VE', currency: 'VES', usdReference: 'si', usdRate: '36,5' }).usdRate).toBe('36.5');
    expect(cleanMoney({ country: 'OTRO', currency: 'USD', usdReference: 'si', usdRate: '' }).usdReference).toBe('no');
  });
});
