import type { MouseEvent, ReactNode } from 'react';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { socialLabels, socialNetworks, socialUrl, whatsappUrl, type SocialNetwork } from '@/lib/social-links';

const paths: Record<SocialNetwork, ReactNode> = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.2 6.8h.01" /></>,
  tiktok: <path d="M21 7.9v4a10 10 0 0 1-5-1.9v4.5a6.5 6.5 0 1 1-8-6.3v4.3a2.5 2.5 0 1 0 4 2V3h4.1A6 6 0 0 0 21 7.9Z" />,
  facebook: <path d="M17.5 3h-2.8a4.7 4.7 0 0 0-4.7 4.7V10H7v4h3v7h4v-7h3l1-4h-4V7.7a1 1 0 0 1 1-1h2.5Z" />,
};

/** Icon links for the networks that have a valid profile; renders nothing when there is none. */
export function SocialLinks({ owner, links, whatsapp, className = '' }: { owner: string; links: Partial<Record<SocialNetwork, unknown>>; whatsapp?: string; className?: string }) {
  const items = socialNetworks.map(network => ({ network, url: socialUrl(network, links[network]) })).filter(i => i.url);
  const chat = whatsappUrl(whatsapp);
  if (!items.length && !chat) return null;
  const stop = (event: MouseEvent) => event.stopPropagation();
  const base = 'flex size-11 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring';
  return <ul className={`flex flex-wrap items-center gap-2 ${className}`} aria-label={`Redes sociales de ${owner}`}>
    {items.map(({ network, url }) => <li key={network}><a href={url} target="_blank" rel="noopener noreferrer" onClick={stop} aria-label={`${socialLabels[network]} de ${owner}`} title={socialLabels[network]} className={`${base} border border-border text-foreground hover:bg-muted`}>
      <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[network]}</svg>
    </a></li>)}
    {chat && <li><a href={chat} target="_blank" rel="noopener noreferrer" onClick={stop} aria-label={`WhatsApp de ${owner}`} title="WhatsApp" className={`${base} bg-whatsapp text-on-whatsapp hover:bg-whatsapp/90`}><WhatsAppIcon className="size-5" /></a></li>}
  </ul>;
}
