import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart, cartCount, cartTotal } from "@/stores/cart";
import { formatCLP } from "@/lib/products";
import { whatsappOrder } from '@/lib/whatsapp';
import { useOrder } from '@/components/store/OrderDialog';
import { catalogQuery } from '@/lib/store.queries';
import { mergeCatalog } from '@/lib/catalog';
import { useQuery } from '@tanstack/react-query';
import type { Product } from '@/lib/products';

export function CartDrawer() {
  const { lines: storedLines, open, setOpen, setQty } = useCart();
  const { data } = useQuery(catalogQuery);
  const catalog = mergeCatalog((data?.products ?? []) as Product[]);
  const lines = storedLines.map(line => ({ ...line, product: catalog.find(p => p.id === line.product.id) ?? line.product }));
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
            <p>Aún no agregas zapatos.</p>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-4">
              {lines.map(({ product: p, qty }) => (
                <div key={p.id} className="flex gap-3 border-b border-border pb-4">
                  <img src={p.image} alt={p.model} className="h-20 w-20 rounded-md bg-muted object-cover" />
                  <div className="flex-1">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">{p.brand}</p>
                    <p className="font-medium">{p.model}</p>
                    <p className="text-sm text-muted-foreground">Talla {p.size}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setQty(p.id, qty - 1)} aria-label="Restar"><Minus className="h-3 w-3" /></Button>
                      <span className="w-6 text-center text-sm">{qty}</span>
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setQty(p.id, qty + 1)} aria-label="Sumar"><Plus className="h-3 w-3" /></Button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setQty(p.id, 0)} aria-label="Quitar"><Trash2 className="h-4 w-4" /></Button>
                    <span className="font-semibold">{formatCLP(p.price * qty)}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-3 border-t border-border p-4">
              <div className="flex justify-between text-lg"><span>Subtotal</span><span className="font-bold">{formatCLP(cartTotal(lines))}</span></div>
              <Button size="lg" className="w-full uppercase tracking-wider" onClick={() => { useOrder.getState().show(whatsappOrder(lines, window.location.origin)); }}>
                Comprar por WhatsApp
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
