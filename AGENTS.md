<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Tenant mutations use the browser's RLS-scoped client and store_memberships; platform_masters and verified email assignments are protected, preventing visitor privilege escalation.
- Public catalog reads use a publishable server client filtered by slug and store_id; bundled images are fallback-only for persisted legacy rows, never seed catalogs for new tenants.
- Store and profile images use private Storage buckets with read policies and expiring URLs; workspace restrictions forbid public buckets.
- Keep a single identity subscription in the shared provider and protected pages under the authenticated layout to prevent stale account controls and signed-out data exposure.
- Serialize the per-request Query cache in router dehydration and restore it during hydration so SSR catalog reads are reused in the browser.
- WhatsApp checkout uses each store's phone and slug-scoped permanent product links; carts contain one tenant, and confirmed sales use an atomic stock-decrement RPC with immutable price history.
- Shared Storefront, ProductPage and TenantAdmin views use slug/store-id keyed Query caches so tenant navigation cannot reuse another store's administrative data.
- Keep `/tienda/$slug` as the canonical public store URL and preserve assigned slugs on brand-name edits; resolve preview and local origins to the published public origin when generating shareable links while preserving custom production domains.
- Master contact replacement is an atomic master-only RPC that revokes old memberships; it changes the assigned account, never another user's auth email.
- Store administration and image writes use manages_store for suspension and current verified assignment checks on every request; platform masters retain support access without impersonation.
- Master recovery emails use authenticated server functions and the persisted assignment; recovery events are handled by the shared identity subscription.
- Master action failures use a shared error classifier that handles plain RPC error objects, so expected registration rejections remain actionable without leaking database details.
- Physical addresses live on stores independently of slugs; master registration generates a unique URL from the store name and persists address plus provisioning atomically via RPC, so free-form street addresses never undergo URL validation.
- Keep the official demo designation in the browser-safe demo-store configuration and link to its existing tenant storefront; showcasing a store must never reseed or overwrite its catalog or branding.
- Store types and modules are data (platform_modules, store_types templates, stores.modules jsonb); only masters change them via master_set_store_modules, so new types/modules need no code rewrite.
- Service stores reuse canonical storefront/admin routes; professionals, slots and appointments are tenant-scoped tables, with private photos signed through store_asset_read.
- Service appointments use reserve_service_slot row locks and a unique active-slot index; only set_service_appointment_status changes status, and Chile timezone helpers preserve calendar choices across device timezones.
- Orders are created only through the create_store_order RPC (server-side prices, row locks, reserved stock) before WhatsApp opens; status changes go through set_store_order_status, which owns stock and sales bookkeeping.
- Product variants, gallery paths and attributes live as jsonb on store_products; the normalize_store_product trigger validates them, derives aggregate stock/reserved, and only order RPCs (app.stock_rpc flag) may change reservations.
- Public product options are normalized in a shared browser-safe module; slash-separated choices retain the existing variant ID and pooled stock, while selected values identify cart lines and persist in order notes without changing authoritative RPC prices or reservations.
- Visit analytics use per-store anonymous 30-minute tokens, atomic deduplication and daily counters in Chile time; only manages_store-scoped authenticated reads expose stats, so public tracking never exposes tenant analytics or visitor identity.
- Bulk variant entry expands dynamic axes into individual combinations in the shared editor and skips existing pooled choices; this preserves existing IDs, stock and reservations without changing tenant persistence or order logic.
- Storefront size filtering extracts and normalizes sizes in `src/lib/product-sizes.ts` across variants, attributes, size fields, badges and titles without duplicating the `talla` variant axis; this keeps size discovery consistent across tenants regardless of how products store sizes.
- Shopeeclik's shared visual system follows the single source of truth in [the brand guide](<docs/Shopeeclik guía de marca, dirección B (Crece contigo).md>); keep tenant-specific storefront branding intact, and do not treat the proposed logo as final before approval.

## Marca y UI

- Antes de tocar cualquier interfaz, lee docs/brand.md. Es la fuente de verdad de colores, tipografía, logo y tono de Shopeeclik.
- Usa solo los tokens definidos allí; no escribas colores ni fuentes sueltas en componentes.
- Un solo botón primario por vista. Los botones que abren WhatsApp usan --whatsapp con texto --on-whatsapp.
- No inventes cifras, testimonios, precios ni textos legales: deja un TODO y pregunta.
- Verifica contraste AA con axe antes de dar un cambio por terminado.- Category names are normalized to uppercase via `src/lib/category-label.ts` on create/rename and shown uppercase in storefront and admin, so stores share one professional standard.
- Social links are normalized and validated only in `src/lib/social-links.ts` (store links in `stores.design`, professional links as columns) and rendered through `SocialLinks`, so invalid or empty values never produce a link.
- Store currency settings (country, currency, USD reference, manual rate) live in `stores.design` and are read only through `src/lib/currency.ts`; prices stay integers in the currency's smallest unit and the USD reference is computed at display time, so order RPCs and saved prices never change with the rate.
