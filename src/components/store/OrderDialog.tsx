import { create } from 'zustand';
import { MessageCircle, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { salesPhone } from '@/lib/whatsapp';

export const useOrder = create<{ url: string | null; show: (url: string) => void; close: () => void }>(set => ({
  url: null, show: url => set({ url }), close: () => set({ url: null }),
}));

const phoneLabel = `+${salesPhone.slice(0, 2)} ${salesPhone.slice(2, 3)} ${salesPhone.slice(3, 7)} ${salesPhone.slice(7)}`;

export function OrderDialog() {
  const { url, close } = useOrder();
  const message = url ? decodeURIComponent(new URL(url).searchParams.get('text') ?? '') : '';
  return <Dialog open={Boolean(url)} onOpenChange={open => { if (!open) close(); }}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>¡Gracias por tu compra!</DialogTitle>
        <DialogDescription>Para concretar la compra, escríbenos por WhatsApp y coordinamos la transferencia bancaria y la entrega.</DialogDescription>
      </DialogHeader>
      <p className="text-center text-2xl font-semibold">{phoneLabel}</p>
      <Button asChild size="lg"><a href={url ?? '#'} target="_blank" rel="noopener noreferrer"><MessageCircle />Escribir por WhatsApp</a></Button>
      <Button variant="outline" onClick={() => { void navigator.clipboard.writeText(message).then(() => toast.success('Mensaje copiado. Pégalo en WhatsApp.'), () => toast.error('No se pudo copiar.')); }}><Copy />Copiar detalle del pedido</Button>
      <p className="text-sm text-muted-foreground">Si WhatsApp no se abre, copia el detalle y envíalo al número de arriba.</p>
    </DialogContent>
  </Dialog>;
}
