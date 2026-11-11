import { formatCLP, type Product } from './products';

export const salesPhone = '56978678796';
export function whatsappOrder(lines: { product: Product; qty: number }[], origin: string) {
  const details = lines.map(({ product: p, qty }) => [
    `${p.brand} ${p.model}`, `Talla: ${p.size}`, `Estado: ${p.condition}`,
    `Cantidad: ${qty}`, `Precio por par: ${formatCLP(p.price)}`,
    `Foto y modelo: ${origin}/producto/${encodeURIComponent(p.id)}`,
  ].join('\n')).join('\n\n');
  const total = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const message = `Hola, quiero comprar:\n\n${details}\n\nTotal de productos: ${formatCLP(total)}\n¿Me confirmas disponibilidad, envío y los datos bancarios para pagar por transferencia?`;
  return `https://wa.me/${salesPhone}?text=${encodeURIComponent(message)}`;
}