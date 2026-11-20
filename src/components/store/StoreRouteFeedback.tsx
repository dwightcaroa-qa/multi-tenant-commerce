import { useRouter } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';

export function StoreNotFound() {
  return <main className="mx-auto max-w-xl px-4 py-16 text-center"><h1 className="font-display text-2xl">Tienda no disponible</h1><p className="mt-3 text-muted-foreground">Revisa el enlace de la tienda.</p></main>;
}

export function StoreLoadError() {
  const router = useRouter();
  return <main className="mx-auto max-w-xl px-4 py-16 text-center"><h1 className="font-display text-2xl">No se pudo abrir la tienda</h1><p className="mt-3 text-muted-foreground">Revisa el enlace y tu conexión e inténtalo de nuevo.</p><Button className="mt-6" onClick={() => void router.invalidate()}>Reintentar</Button></main>;
}