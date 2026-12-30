import type { Product } from './products';
import { defaultMoney, formatMoney, usdReference, type StoreMoney } from './currency';

const withRef = (amount: number, money: StoreMoney) => { const ref = usdReference(amount, money); return ref ? `${formatMoney(amount, money)} (${ref})` : formatMoney(amount, money); };
import { orderNumber } from './modules';
import { selectionDetails, type Selection } from './product-options';

export type SavedOrder = { number: number; total: number; items: { product_id: string; name: string; variant?: string; condition?: string; qty: number; unit_price: number }[] };
/** WhatsApp link for an order already saved in the database; prices and total come from the saved order. */
export function whatsappSavedOrder(order: SavedOrder, buyer: { name: string; phone: string }, origin: string, phone: string, slug: string, notes = '', selections: Selection[] = [], money: StoreMoney = defaultMoney) {
  if (!/^[0-9]{8,15}$/.test(phone)) throw new Error('La tienda aún no tiene un WhatsApp válido.');
  const base = `${origin}/tienda/${encodeURIComponent(slug)}`;
  const details = order.items.map((i, index) => [i.name, `Código: ${i.product_id}`, Object.keys(selections[index] ?? {}).length ? selectionDetails({ size: '', selected_options: selections[index] ?? {} }) : i.variant ? `Variante: ${i.variant}` : '', i.condition ? `Estado: ${i.condition}` : '', `Cantidad: ${i.qty}`, `Precio unitario: ${formatMoney(i.unit_price, money)}`, `Subtotal: ${formatMoney(i.qty * i.unit_price, money)}`, `Foto y modelo: ${base}/producto/${encodeURIComponent(i.product_id)}`].filter(Boolean).join('\n')).join('\n\n');
  const message = `Hola, hice el pedido ${orderNumber(order.number)}\nNombre: ${buyer.name}\nWhatsApp: +${buyer.phone}\n\n${details}${notes ? `\n\nNotas: ${notes}` : ''}\n\nTotal: ${withRef(order.total, money)}\n¿Me confirmas los datos bancarios para pagar por transferencia y coordinar la entrega?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export const salesPhone = '56978678796';
export function whatsappOrder(lines: { product: Product; qty: number }[], origin: string, phone = salesPhone, slug?: string, money: StoreMoney = defaultMoney) {
  if (!/^[0-9]{8,15}$/.test(phone)) throw new Error('La tienda aún no tiene un WhatsApp válido.');
  const storeIds = new Set(lines.map(l => l.product.store_id).filter(Boolean));
  if (storeIds.size > 1) throw new Error('El pedido debe pertenecer a una sola tienda.');
  const base = slug ? `${origin}/tienda/${encodeURIComponent(slug)}` : origin;
  const details = lines.map(({ product: p, qty }) => [
    `${p.brand} ${p.model}`, `Código: ${p.id}`, selectionDetails(p), p.condition ? `Estado: ${p.condition}` : '',
    `Cantidad: ${qty}`, `Precio unitario: ${formatMoney(p.price, money)}`,
    `Foto y modelo: ${base}/producto/${encodeURIComponent(p.id)}`,
  ].filter(Boolean).join('\n')).join('\n\n');
  const total = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const message = `Hola, quiero comprar:\n\n${details}\n\nTotal de productos: ${withRef(total, money)}\n¿Me confirmas disponibilidad, envío y los datos bancarios para pagar por transferencia?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
