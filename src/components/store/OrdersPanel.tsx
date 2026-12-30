import { useState } from 'react';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { Button } from '@/components/ui/button';
import { defaultMoney, formatMoney, type StoreMoney } from '@/lib/currency';
import { nextOrderStatuses, orderNumber, orderStatuses, type OrderStatus } from '@/lib/modules';

type Order = { id: string; number: number; customer_name: string; customer_phone: string; items: unknown; notes: string; total: number; status: string; created_at: string };
type Item = { name: string; variant?: string; qty: number; unit_price: number };
const verb: Record<OrderStatus, string> = { pendiente: 'Pendiente', pagado: 'Marcar pagado', entregado: 'Marcar entregado', cancelado: 'Cancelar' };

export function OrdersPanel({ orders, busy, onStatus, storeName, money = defaultMoney }: { orders: Order[]; busy: boolean; storeName: string; money?: StoreMoney; onStatus: (id: string, status: OrderStatus) => void }) {
  const [tab, setTab] = useState<OrderStatus>('pendiente');
  const list = orders.filter(o => o.status === tab);
  return <section className="mt-10 border-b border-border pb-8"><h2 className="font-display text-2xl">Pedidos</h2>
    <div role="tablist" className="mt-4 flex flex-wrap gap-2">{orderStatuses.map(s => <Button key={s.id} role="tab" aria-selected={tab === s.id} variant={tab === s.id ? 'default' : 'outline'} size="sm" onClick={() => setTab(s.id)}>{s.label} ({orders.filter(o => o.status === s.id).length})</Button>)}</div>
    <div className="mt-4 divide-y divide-border">{list.length ? list.map(o => { const items = (Array.isArray(o.items) ? o.items : []) as Item[]; const chat = `https://wa.me/${o.customer_phone}?text=${encodeURIComponent(`Hola ${o.customer_name}, te escribimos de ${storeName} por tu pedido ${orderNumber(o.number)}.`)}`; return <article key={o.id} className="py-4">
      <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold">Pedido {orderNumber(o.number)} · {o.customer_name}</h3><p className="text-sm text-muted-foreground">+{o.customer_phone} · {new Date(o.created_at).toLocaleString('es-CL')}</p></div><p className="text-lg font-semibold">{formatMoney(o.total, money)}</p></div>
      <ul className="mt-2 text-sm">{items.map((i, n) => <li key={n}>{i.qty} × {i.name}{i.variant ? ` · ${i.variant}` : ''} — {formatMoney(i.qty * i.unit_price, money)}</li>)}</ul>
      {o.notes && <p className="mt-1 text-sm">Notas: {o.notes}</p>}
      <div className="mt-3 flex flex-wrap gap-2"><Button asChild size="sm" className="bg-whatsapp text-on-whatsapp hover:bg-whatsapp/90"><a href={chat} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />WhatsApp del cliente</a></Button>{nextOrderStatuses[o.status as OrderStatus]?.map(s => <Button key={s} size="sm" variant={s === 'cancelado' ? 'ghost' : 'default'} disabled={busy} onClick={() => { if (s !== 'cancelado' || window.confirm(`¿Cancelar el pedido ${orderNumber(o.number)}? El stock volverá a estar disponible.`)) onStatus(o.id, s); }}>{verb[s]}</Button>)}</div>
    </article>; }) : <p className="py-4 text-muted-foreground">No hay pedidos en este estado.</p>}</div>
  </section>;
}
