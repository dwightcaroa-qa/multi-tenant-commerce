export function pageMeta(title: string, description: string, brand = 'Tiendas') {
  return { meta: [
    { title: `${title} — ${brand}` }, { name: 'description', content: description },
    { property: 'og:title', content: `${title} — ${brand}` }, { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] };
}