import { useState, type FormEvent } from 'react';
import { create } from 'zustand';
import { MessageCircle, Copy, Loader2 } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import type { Product } from '@/lib/products';
import { defaultMoney, formatMoney, usdReference, type StoreMoney } from '@/lib/currency';
import { whatsappSavedOrder, type SavedOrder } from '@/lib/whatsapp';
import { orderNumber } from '@/lib/modules';
import { useCart } from '@/stores/cart';
import { lineKey } from '@/lib/variants';
import { orderSelectionNotes, selectionDetails } from '@/lib/product-options';
import { publicStorefrontOrigin } from '@/lib/store-address';

type Checkout = { storeId: string; phone: string; slug: string; lines: { product: Product; qty: number }[]; fromCart?: boolean; money?: StoreMoney };
export const useOrder = create<{ checkout: Checkout | null; show: (c: Checkout) => void; close: () => void }>(set => ({
  checkout: null, show: checkout => set({ checkout }), close: () => set({ checkout: null }),
}));

export function OrderDialog() {
  const { checkout, close } = useOrder();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ url: string; number: number } | null>(null);
  const total = checkout?.lines.reduce((a, l) => a + l.qty * l.product.price, 0) ?? 0;
  const money = checkout?.money ?? defaultMoney;
  function reset(open: boolean) { if (open || busy) return; close(); setDone(null); }
  async function submit(e: FormEvent) {
    e.preventDefault(); if (!checkout) return;
    const phone = buyerPhone.replace(/\D/g, '');
    if (!/^[0-9]{8,15}$/.test(phone)) { toast.error('Escribe tu WhatsApp con código de país, por ejemplo 56912345678.'); return; }
    const notes = orderSelectionNotes(checkout.lines);
    if (notes.length > 500) { toast.error('El pedido tiene demasiadas opciones. Divídelo en dos pedidos para guardar todas tus elecciones.'); return; }
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc('create_store_order', { target: checkout.storeId, buyer_name: name.trim(), buyer_phone: phone, order_notes: notes, order_items: checkout.lines.map(l => ({ product_id: l.product.id, variant_id: l.product.variant_id ?? null, qty: l.qty })) });
      if (error) throw new Error(error.message.includes('stock') ? error.message : 'No se pudo crear el pedido. Inténtalo de nuevo.');
      const order = data as unknown as SavedOrder;
      setDone({ number: order.number, url: whatsappSavedOrder(order, { name: name.trim(), phone }, publicStorefrontOrigin(window.location.origin), checkout.phone, checkout.slug, '', checkout.lines.map(l => l.product.selected_options ?? {}), money) });
      if (checkout.fromCart) { useCart.getState().clear(); useCart.getState().setOpen(false); }
      void queryClient.invalidateQueries({ queryKey: ['catalog', checkout.slug] });
    } catch (err) { toast.error(err instanceof Error ? err.message : 'No se pudo crear el pedido.'); }
    finally { setBusy(false); }
  }
  const message = done ? new URL(done.url).searchParams.get('text') ?? '' : '';
  return <Dialog open={Boolean(checkout)} onOpenChange={reset}>
    <DialogContent>
      {done ? <>
        <DialogHeader>
          <DialogTitle>¡Pedido {orderNumber(done.number)} recibido!</DialogTitle>
          <DialogDescription>Para concretar la compra, escríbenos por WhatsApp y coordinamos la transferencia bancaria y la entrega.</DialogDescription>
        </DialogHeader>
        <p className="text-center text-2xl font-semibold">+{checkout?.phone}</p>
        <Button asChild size="lg" className="bg-whatsapp text-on-whatsapp hover:bg-whatsapp/90"><a href={done.url} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />Escribir por WhatsApp</a></Button>
        <Button variant="outline" onClick={() => { void navigator.clipboard.writeText(message).then(() => toast.success('Mensaje copiado. Pégalo en WhatsApp.'), () => toast.error('No se pudo copiar.')); }}><Copy />Copiar detalle del pedido</Button>
        <p className="text-sm text-muted-foreground">Tu pedido queda reservado mientras coordinamos el pago.</p>
      </> : <>
        <DialogHeader>
          <DialogTitle>Confirmar pedido</DialogTitle>
          <DialogDescription>Guardamos tu pedido y luego lo envías por WhatsApp.</DialogDescription>
        </DialogHeader>
        <ul className="max-h-60 overflow-y-auto divide-y divide-border text-sm">{checkout?.lines.map(l => <li key={lineKey(l.product)} className="flex justify-between gap-3 py-2"><span className="min-w-0 break-words">{l.qty} × {l.product.brand} {l.product.model}<span className="block text-muted-foreground">{selectionDetails(l.product)}</span></span><span className="shrink-0">{formatMoney(l.qty * l.product.price, money)}</span></li>)}</ul>
        <p className="flex justify-between text-lg font-semibold"><span>Total</span><span className="text-right">{formatMoney(total, money)}{usdReference(total, money) && <span className="block text-xs font-normal text-muted-foreground">{usdReference(total, money)}</span>}</span></p>
        <form onSubmit={submit} className="space-y-3">
          <label className="block space-y-1"><span>Tu nombre</span><Input required maxLength={80} value={name} onChange={e => setName(e.target.value)} /></label>
          <label className="block space-y-1"><span>Tu WhatsApp (con código de país)</span><Input required inputMode="tel" placeholder="56912345678" value={buyerPhone} onChange={e => setBuyerPhone(e.target.value)} /></label>
          <Button size="lg" className="w-full" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <MessageCircle />}Confirmar pedido</Button>
        </form>
      </>}
    </DialogContent>
  </Dialog>;
}
