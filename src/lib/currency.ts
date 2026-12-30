/** Per-store currency: prices are stored as integers in the currency's smallest unit (pesos, bolívares, cents). */
export const currencies = {
  CLP: { label: 'Peso chileno (CLP)', decimals: 0, locale: 'es-CL' },
  EUR: { label: 'Euro (EUR)', decimals: 2, locale: 'de-DE' },
  VES: { label: 'Bolívar (VES)', decimals: 0, locale: 'de-DE' },
  USD: { label: 'Dólar estadounidense (USD)', decimals: 2, locale: 'en-US' },
} as const;
export type CurrencyCode = keyof typeof currencies;
export const currencyCodes = Object.keys(currencies) as CurrencyCode[];

export const countries = [
  { id: 'CL', label: 'Chile', currency: 'CLP', usdReference: false },
  { id: 'ES', label: 'España', currency: 'EUR', usdReference: false },
  { id: 'VE', label: 'Venezuela', currency: 'VES', usdReference: true },
  { id: 'OTRO', label: 'Otro país', currency: 'USD', usdReference: false },
] as const satisfies readonly { id: string; label: string; currency: CurrencyCode; usdReference: boolean }[];

export type StoreMoney = { currency: CurrencyCode; usdReference: boolean; usdRate: number };
export const defaultMoney: StoreMoney = { currency: 'CLP', usdReference: false, usdRate: 0 };
export type MoneySettings = { country: string; currency: string; usdReference: string; usdRate: string };

export const isCurrency = (value: unknown): value is CurrencyCode => typeof value === 'string' && value in currencies;
/** Manual rate typed by the owner (local currency per 1 USD); 0 when empty or invalid. Accepts comma decimals. */
export function parseRate(raw: unknown): number {
  const n = typeof raw === 'string' && raw.trim() ? Number(raw.trim().replace(',', '.')) : NaN;
  return Number.isFinite(n) && n > 0 ? n : 0;
}
/** Defaults for a country: its currency and whether the USD reference starts on. */
export function countryDefaults(country: string): Pick<MoneySettings, 'country' | 'currency' | 'usdReference'> {
  const c = countries.find(x => x.id === country) ?? countries[0];
  return { country: c.id, currency: c.currency, usdReference: c.usdReference ? 'si' : 'no' };
}
/** Money settings of a store from its saved design; stores without a currency use CLP. */
export function storeMoney(design: unknown): StoreMoney {
  const d = (design && typeof design === 'object' ? design : {}) as Record<string, unknown>;
  const currency = isCurrency(d['currency']) ? d['currency'] : 'CLP';
  const flag = d['usdReference'];
  const byCountry = countries.find(c => c.id === d['country'])?.usdReference ?? false;
  return { currency, usdReference: currency !== 'USD' && (flag === 'si' || (flag !== 'no' && byCountry)), usdRate: parseRate(d['usdRate']) };
}
/** Validates what the administrator chose; throws a clear message when the rate is not a positive number. */
export function cleanMoney(values: MoneySettings): MoneySettings {
  const country = countries.some(c => c.id === values.country) ? values.country : 'CL';
  const currency = isCurrency(values.currency) ? values.currency : 'CLP';
  const text = values.usdRate.trim();
  if (text && !parseRate(text)) throw new Error('La tasa de cambio debe ser un número mayor que cero, por ejemplo 36,50.');
  return { country, currency, usdReference: currency !== 'USD' && values.usdReference === 'si' ? 'si' : 'no', usdRate: text ? String(parseRate(text)) : '' };
}

const number = (value: number, locale: string, decimals: number) => value.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
/** Price in the store's currency, e.g. $19.990 · 19,90 € · Bs. 1.250 · $19.90 USD. */
export function formatMoney(amount: number, money: StoreMoney = defaultMoney): string {
  const { decimals, locale } = currencies[money.currency];
  const text = number(amount / 10 ** decimals, locale, decimals);
  return money.currency === 'EUR' ? `${text} €` : money.currency === 'VES' ? `Bs. ${text}` : money.currency === 'USD' ? `$${text} USD` : `$${text}`;
}
/** Display-only USD reference ("≈ $24 USD · Ref."); '' when it is off, has no rate, or the store already sells in USD. */
export function usdReference(amount: number, money: StoreMoney = defaultMoney): string {
  if (!money.usdReference || money.currency === 'USD' || !(money.usdRate > 0)) return '';
  const usd = amount / 10 ** currencies[money.currency].decimals / money.usdRate;
  return `≈ $${number(usd, 'en-US', usd < 10 ? 2 : 0)} USD · Ref.`;
}
/** Stored integer → the number shown in a price field (19.9 for 1990 cents). */
export const priceToInput = (amount: number, money: StoreMoney = defaultMoney) => amount / 10 ** currencies[money.currency].decimals;
/** Number typed in a price field → stored integer; NaN stays NaN so forms can reject it. */
export const priceFromInput = (value: number, money: StoreMoney = defaultMoney) => Math.round(value * 10 ** currencies[money.currency].decimals);
export const priceStep = (money: StoreMoney = defaultMoney) => (currencies[money.currency].decimals ? 0.01 : 1);
