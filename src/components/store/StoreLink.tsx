import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PUBLISHED_STOREFRONT_ORIGIN, publicStorefrontOrigin, storefrontUrl } from "@/lib/store-address";

export function StoreLink({ slug }: { slug: string }) {
  const [origin, setOrigin] = useState(PUBLISHED_STOREFRONT_ORIGIN);
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);
  useEffect(() => {
    setOrigin(publicStorefrontOrigin(window.location.origin));
  }, []);
  const url = storefrontUrl(origin, slug);

  async function copy() {
    setCopying(true);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Enlace copiado");
    } catch {
      setCopied(false);
      toast.error("No se pudo copiar. Selecciona el enlace y cópialo manualmente.");
    } finally {
      setCopying(false);
    }
  }

  return (
    <section
      aria-labelledby="store-link-title"
      className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex sm:items-center sm:gap-5"
    >
      <div className="min-w-0 flex-1">
        <h2 id="store-link-title" className="text-sm font-semibold text-slate-900">
          Enlace público de tu tienda
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Input
            aria-label="URL pública de la tienda"
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 basis-full bg-slate-50 sm:basis-0 sm:flex-1"
          />
          <Button type="button" disabled={!url || copying} onClick={() => void copy()}>
            {copied ? <Check /> : <Copy />}
            {copied ? "Enlace copiado" : "Copiar enlace"}
          </Button>
        </div>
      </div>
      <Button asChild variant="outline" className="mt-3 w-full shrink-0 sm:mt-0 sm:w-auto">
        <a href={url} target="_blank" rel="noopener noreferrer">
          <ExternalLink />
          Ver tienda
        </a>
      </Button>
      <span role="status" className="sr-only">
        {copied ? "Enlace copiado" : ""}
      </span>
    </section>
  );
}
