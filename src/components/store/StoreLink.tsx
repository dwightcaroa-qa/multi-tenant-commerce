import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { storefrontUrl } from '@/lib/store-address';

export function StoreLink({ slug }: { slug: string }) {
  const [origin, setOrigin] = useState('');
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);
  useEffect(() => { setOrigin(window.location.origin); }, []);
  const url = origin ? storefrontUrl(origin, slug) : '';

  async function copy() {
    setCopying(true);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Enlace copiado');
    } catch {
      setCopied(false);
      toast.error('No se pudo copiar. Selecciona el enlace y cópialo manualmente.');
    } finally { setCopying(false); }
  }

  return <section aria-labelledby="store-link-title" className="mt-8 border-y border-border py-6">
    <h2 id="store-link-title" className="text-xl font-semibold">Enlace público de tu tienda</h2>
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <Input aria-label="URL pública de la tienda" readOnly value={url} onFocus={e => e.currentTarget.select()} className="min-w-0 basis-full sm:basis-0 sm:flex-1" />
      <Button type="button" disabled={!url || copying} onClick={() => void copy()}>
        {copied ? <Check /> : <Copy />}{copied ? 'Enlace copiado' : 'Copiar enlace'}
      </Button>
      <Button asChild variant="outline"><Link to="/tienda/$slug" params={{ slug }} target="_blank" rel="noopener noreferrer"><ExternalLink />Abrir tienda</Link></Button>
    </div>
    <span role="status" className="sr-only">{copied ? 'Enlace copiado' : ''}</span>
  </section>;
}