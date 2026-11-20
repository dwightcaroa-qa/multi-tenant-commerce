export function pageMeta(title: string, description: string, brand = 'Tiendas', image?: string) {
  return { meta: [
    { title: `${title} — ${brand}` }, { name: 'description', content: description },
    { property: 'og:title', content: `${title} — ${brand}` }, { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
    ...(image?.startsWith('https://') ? [{ property: 'og:image', content: image }, { name: 'twitter:image', content: image }] : []),
  ] };
}