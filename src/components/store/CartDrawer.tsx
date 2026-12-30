import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart, cartCount, cartTotal } from "@/stores/cart";
import { formatMoney, storeMoney, usdReference } from '@/lib/currency';
import { useOrder } from '@/components/store/OrderDialog';
import { tenantCatalogQuery } from '@/lib/store.queries';
import { useQuery } from '@tanstack/react-query';
import { lineKey } from '@/lib/variants';
import { refreshCartProduct, selectionDetails } from '@/lib/product-options';
import { readModules } from '@/lib/modules';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';

export function CartDrawer({ slug = 'segundo-paso' }: { slug?: string }) {
  const { lines: storedLines, open, setOpen, setQty } = useCart();
  const { data } = useQuery(tenantCatalogQuery(slug));
  const catalog = data?.products ?? [];
  const money = storeMoney(data?.design);
  const axes = readModules(data?.store.modules)['variantes']?.axes ?? [];
  const lines = storedLines.filter(line => line.product.store_id === data?.store.id).flatMap(line => { const current = catalog.find(p => p.id === line.product.id); if (!current) return []; const product = refreshCartProduct(current, line.product, axes); return product ? [{ ...line, product }] : []; });
  const count = cartCount(lines);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl uppercase">Tu carrito</SheetTitle>
          <SheetDescription>{count === 0 ? "Está vacío" : `${count} producto${count > 1 ? "s" : ""}`}</SheetDescription>
        </SheetHeader>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
            <ShoppingBag className="h-10 w-10" />
            <p>Aún no agregas productos.</p>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-4">
              {lines.map(({ product: p, qty }) => (
                <div key={lineKey(p)} className="flex gap-3 border-b border-border pb-4">
                  <img src={p.image} alt={p.model} className="h-20 w-16 shrink-0 rounded-md bg-muted object-cover object-top" />
                  <div className="min-w-0 flex-1 break-words">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">{p.brand}</p>
                    <p className="font-medium">{p.model}</p>
                    <p className="text-sm text-muted-foreground">{selectionDetails(p)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setQty(lineKey(p), qty - 1)} aria-label="Restar"><Minus className="h-3 w-3" /></Button>
                      <span className="w-6 text-center text-sm">{qty}</span>
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setQty(lineKey(p), qty + 1)} aria-label="Sumar"><Plus className="h-3 w-3" /></Button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setQty(lineKey(p), 0)} aria-label="Quitar"><Trash2 className="h-4 w-4" /></Button>
                    <span className="font-semibold">{formatMoney(p.price * qty, money)}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-3 border-t border-border p-4">
              <div className="flex justify-between text-lg"><span>Subtotal</span><span className="text-right font-bold">{formatMoney(cartTotal(lines), money)}{usdReference(cartTotal(lines), money) && <span className="block text-xs font-normal text-muted-foreground">{usdReference(cartTotal(lines), money)}</span>}</span></div>
              <Button disabled={!data?.store.whatsapp} size="lg" className="w-full bg-whatsapp uppercase tracking-wider text-on-whatsapp hover:bg-whatsapp/90" onClick={() => { if (data) useOrder.getState().show({ storeId: data.store.id, phone: data.store.whatsapp, slug, lines, fromCart: true, money }); }}>
                <WhatsAppIcon className="h-4 w-4" />
                Comprar por WhatsApp
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
