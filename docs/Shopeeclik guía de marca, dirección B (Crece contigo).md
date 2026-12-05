# Shopeeclik: guía de marca (dirección B, Crece contigo)

Versión 0.1 · 2026-12-05. Propuesta inicial para validar; el logo definitivo conviene que lo afine un diseñador.

## Reglas para agentes (leer primero)

Esta guía es la fuente de verdad visual y de tono de Shopeeclik. Antes de tocar cualquier interfaz:

1. Usa solo los tokens de la sección 7. No escribas colores hex, rgb ni fuentes sueltas en componentes.
2. El violeta (`--brand-500`) es el color de marca. El lima (`--lime-400`) es un acento: nunca lo uses como texto sobre fondo claro.
3. Un solo botón primario por vista. Todos los controles táctiles miden al menos 44 px.
4. El botón que abre WhatsApp usa `--whatsapp` con texto `--on-whatsapp`.
5. Escribe en español neutro latinoamericano, tuteando, con frases cortas (sección 6).
6. No inventes cifras, testimonios, precios ni textos legales: deja un `TODO` visible y pregunta.
7. Verifica contraste AA (4,5:1 en texto normal) con axe o Lighthouse antes de dar un cambio por terminado.

## 1. Idea de marca

> Shopeeclik es el punto de partida para quien recién empieza a vender por redes: una tienda sin complicaciones que te da visibilidad, no te cobra comisión y te acompaña cuando crezcas, incluso con tu propio dominio.

- **Concepto:** empieza aquí, crece contigo.
- **Personalidad:** cercana, ágil y confiable.
- **Territorio visual:** violeta como color de marca (distinto al azul de gran parte de la competencia) y lima como chispa de crecimiento y de pedido nuevo.
- **Qué NO es:** una plataforma corporativa ni una herramienta técnica. Habla como alguien que te ayuda a arrancar.

## 2. Logo

**Concepto:** una bolsa de compras (la tienda) con un punto lima en la esquina, que representa el pedido nuevo que llega y el crecimiento. El logotipo va en minúsculas, redondeado y amable: `shopee` en tinta y `clik` en violeta.

**Icono (SVG, 48 x 48)**

```svg
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48' role='img' aria-label='Shopeeclik'>
  <rect width='48' height='48' rx='12' fill='#6D4AFF'/>
  <path d='M14 20h20l-1.6 14a3 3 0 0 1-3 2.6H18.6a3 3 0 0 1-3-2.6z' fill='#FFFFFF'/>
  <path d='M18.5 20v-2.5a5.5 5.5 0 0 1 11 0V20' fill='none' stroke='#FFFFFF' stroke-width='3' stroke-linecap='round'/>
  <circle cx='36' cy='12' r='5' fill='#C8F169'/>
</svg>
```

**Logotipo de texto (HTML/CSS)**

```html
<span class='logo-word'>shopee<b>clik</b></span>
```

```css
.logo-word { font-family: var(--font-sans); font-weight: 800; letter-spacing: -0.02em; color: var(--ink-950); }
.logo-word b { color: var(--brand-500); font-weight: 800; }
```

**Versiones**

| Versión | Fondo | Icono | Texto |
| --- | --- | --- | --- |
| Principal | Blanco o lavanda clara | Violeta con bolsa blanca y punto lima | `shopee` tinta + `clik` violeta |
| Sobre oscuro | Tinta `#14122B` | Violeta con bolsa blanca y punto lima | `shopee` blanco + `clik` lima |
| Monocromo | Cualquiera | Una sola tinta (tinta o blanco) | Una sola tinta |
| Solo icono | Cualquiera | Para favicon, avatar de redes, app | Sin texto |

**Reglas de uso**

- **Espacio libre:** como mínimo el diámetro del punto lima (10 px en el icono de 48 px) alrededor del logo.
- **Tamaño mínimo:** icono 16 px, logotipo completo 96 px de ancho.
- **No:** estirar, rotar, cambiar los colores, poner el logo sobre fotos con poco contraste, añadir sombras o degradados, ni usar el lima como texto sobre fondo claro.

## 3. Color

**Proporción recomendada:** 60 % neutros (blanco, lavanda clara), 30 % violeta y tinta, 10 % lima.

### Violeta (marca)

| Token | Hex | Uso |
| --- | --- | --- |
| `--brand-50` | `#F1EEFF` | Fondos suaves, secciones alternas |
| `--brand-100` | `#E3DCFF` | Chips, hover suave |
| `--brand-200` | `#C9BBFF` | Bordes de énfasis |
| `--brand-300` | `#A994FF` | Ilustraciones |
| `--brand-400` | `#8A6DFF` | Iconos secundarios |
| `--brand-500` | `#6D4AFF` | **Color de marca**: botones primarios, enlaces grandes |
| `--brand-600` | `#5733E0` | Hover, texto violeta sobre fondos claros |
| `--brand-700` | `#4326B8` | Estado presionado |
| `--brand-800` | `#311B8A` | Fondos oscuros secundarios |
| `--brand-900` | `#1F1259` | Fondos oscuros profundos |

### Tinta y neutros

| Token | Hex | Uso |
| --- | --- | --- |
| `--ink-950` | `#14122B` | Texto principal, fondos oscuros |
| `--ink-900` | `#1E1B3A` | Superficies oscuras elevadas |
| `--ink-700` | `#4A4766` | Texto secundario |
| `--ink-500` | `#6B6885` | Texto de apoyo, placeholders |
| `--ink-300` | `#C5C3D6` | Bordes marcados |
| `--ink-200` | `#E0DEEB` | Bordes por defecto |
| `--ink-100` | `#EEEDF5` | Fondos de campos |
| `--ink-50` | `#F7F6FB` | Fondo de página alterno |
| `--white` | `#FFFFFF` | Superficies y tarjetas |

### Lima (acento)

| Token | Hex | Uso |
| --- | --- | --- |
| `--lime-300` | `#DDF59B` | Fondos de resaltado |
| `--lime-400` | `#C8F169` | **Acento**: punto del logo, badges, destacados sobre fondo oscuro |
| `--lime-500` | `#B0DB4A` | Hover del acento |
| `--lime-700` | `#5E7A12` | Único lima permitido como texto sobre fondo claro |

### Estados y WhatsApp

| Token | Hex | Uso |
| --- | --- | --- |
| `--success` | `#12775A` | Éxito (texto e iconos) |
| `--warning` | `#B45309` | Aviso (texto); relleno `#F5A524` |
| `--danger` | `#D92D4A` | Error |
| `--whatsapp` | `#25D366` | Solo botones que abren WhatsApp |
| `--on-whatsapp` | `#0B1F14` | Texto sobre el verde de WhatsApp (el blanco no alcanza contraste) |

### Pares de contraste previstos

Los cálculos son aproximados; hay que validarlos con axe o Lighthouse.

| Texto sobre fondo | Ratio aprox. | Uso permitido |
| --- | --- | --- |
| Blanco sobre `--brand-500` | 5,1:1 | Botones y texto normal |
| `--brand-600` sobre `--brand-50` | 6,2:1 | Enlaces y chips |
| `--brand-500` sobre `--brand-50` | 4,5:1 | Solo texto grande o negrita |
| `--ink-950` sobre `--lime-400` | 14:1 | Badges y botones de acento |
| `--lime-400` sobre `--ink-950` | 14:1 | Textos de acento en bandas oscuras |
| `--ink-700` sobre blanco | 8,8:1 | Texto secundario |
| `--ink-500` sobre blanco | 5,3:1 | Texto de apoyo |
| `--ink-950` sobre `--whatsapp` | 8,8:1 | Botón de WhatsApp |

## 4. Tipografía

- **Familia principal:** Plus Jakarta Sans (Google Fonts, licencia abierta) para títulos y texto. Pesos: 400, 500, 700 y 800.
- **Monoespaciada:** JetBrains Mono para URLs de tienda y el mensaje de WhatsApp en el mockup.
- **Carga:** `font-display: swap`, autoalojar los archivos si el stack lo permite y precargar el peso 800.

| Estilo | Tamaño / interlineado | Peso | Uso |
| --- | --- | --- | --- |
| Display | 48 / 56 (móvil 36 / 42) | 800 | Titular del hero |
| H1 | 40 / 48 (móvil 32 / 38) | 800 | Títulos de sección |
| H2 | 32 / 40 (móvil 26 / 32) | 700 | Subtítulos |
| H3 | 24 / 32 | 700 | Tarjetas destacadas |
| H4 | 20 / 28 | 700 | Títulos de tarjeta |
| Cuerpo | 16 / 26 | 400 | Texto general |
| Cuerpo pequeño | 14 / 22 | 500 | Descripciones |
| Etiqueta | 12 / 16 | 700 | Badges (mínimo 12 px) |

## 5. Componentes base

| Componente | Especificación |
| --- | --- |
| Botón primario | Fondo `--brand-500`, hover `--brand-600`, texto blanco, peso 700, alto 48 px (mínimo 44), radio 10 px |
| Botón secundario | Fondo blanco, borde `--ink-200`, texto `--ink-950`, hover fondo `--brand-50` |
| Botón de acento | Fondo `--lime-400`, texto `--ink-950`; solo en bandas oscuras o como destacado (uno por vista) |
| Botón WhatsApp | Fondo `--whatsapp`, texto `--on-whatsapp`, icono de WhatsApp a la izquierda |
| Tarjeta | Fondo blanco, borde `--ink-200`, radio 16 px, sombra suave |
| Badge | Alto 24 px, radio píldora, fondo `--brand-100` y texto `--brand-700`; el de acento va en lima con texto tinta |
| Campo de texto | Alto 48 px, borde `--ink-300`, radio 10 px, foco con anillo `--brand-500` de 3 px |
| Banda oscura (CTA final) | Fondo `--ink-950`, títulos blancos, acento `--lime-400`, botón de acento |

Principio: un solo botón primario por vista y bordes redondeados en todo (la marca es amable, no angulosa).

## 6. Tono de voz

**Cómo suena:** un amigo que ya vende y te explica cómo arrancar, sin vueltas. Cercano, directo y honesto.

**Reglas**

1. Tutea siempre y usa español neutro latinoamericano.
2. Frases cortas, verbos de acción al inicio en los botones.
3. Habla de beneficios concretos (más pedidos, menos vueltas), no de tecnología.
4. No prometas lo que el producto no hace; todo número debe poder verificarse.
5. Evita jerga como SaaS, e-commerce, omnicanal, solución integral o ecosistema.
6. Celebra los avances sin exagerar; sin signos de exclamación en mensajes del sistema.
7. En el logo va `shopeeclik` en minúsculas; en el texto corrido, Shopeeclik con mayúscula inicial.

| En lugar de | Escribe |
| --- | --- |
| Plataforma integral de comercio electrónico | Tu tienda lista en 5 minutos |
| Optimice su presencia digital | Vende más por Instagram y TikTok |
| Gestión omnicanal de pedidos | Los pedidos llegan a tu WhatsApp |
| Próximamente disponible | Pronto, avísame |
| Error al procesar la solicitud | No pudimos guardar tu producto. Intenta de nuevo. |

**Ejemplos de microcopy**

- Titular del hero: *Empieza hoy. Crece con nosotros.*
- Subtítulo: *Tu tienda sigue contigo cuando vendas más: sin comisiones y, cuando quieras, con tu propio dominio.*
- CTA principal: *Crear mi tienda*. CTA secundario: *Ver una tienda de ejemplo*.
- Estado vacío: *Aún no tienes productos. Sube el primero y comparte tu link.*
- Confirmación: *Producto guardado*.

## 7. Tokens (CSS)

```css
:root {
  --brand-50: #F1EEFF; --brand-100: #E3DCFF; --brand-200: #C9BBFF; --brand-300: #A994FF;
  --brand-400: #8A6DFF; --brand-500: #6D4AFF; --brand-600: #5733E0; --brand-700: #4326B8;
  --brand-800: #311B8A; --brand-900: #1F1259;

  --ink-950: #14122B; --ink-900: #1E1B3A; --ink-700: #4A4766; --ink-500: #6B6885;
  --ink-300: #C5C3D6; --ink-200: #E0DEEB; --ink-100: #EEEDF5; --ink-50: #F7F6FB; --white: #FFFFFF;

  --lime-300: #DDF59B; --lime-400: #C8F169; --lime-500: #B0DB4A; --lime-700: #5E7A12;

  --success: #12775A; --warning: #B45309; --danger: #D92D4A;
  --whatsapp: #25D366; --on-whatsapp: #0B1F14;

  --color-bg: var(--white);
  --color-bg-alt: var(--ink-50);
  --color-surface: var(--white);
  --color-text: var(--ink-950);
  --color-text-muted: var(--ink-700);
  --color-text-subtle: var(--ink-500);
  --color-border: var(--ink-200);
  --color-primary: var(--brand-500);
  --color-primary-hover: var(--brand-600);
  --color-on-primary: var(--white);
  --color-accent: var(--lime-400);
  --color-on-accent: var(--ink-950);
  --color-focus: var(--brand-500);

  --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, Menlo, monospace;

  --radius-sm: 6px; --radius-md: 10px; --radius-lg: 16px; --radius-xl: 24px; --radius-pill: 999px;
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-5: 24px;
  --space-6: 32px; --space-7: 48px; --space-8: 64px;
  --shadow-sm: 0 1px 2px rgba(20, 18, 43, 0.06);
  --shadow-md: 0 4px 12px rgba(20, 18, 43, 0.08);
  --shadow-lg: 0 12px 32px rgba(20, 18, 43, 0.12);
  --focus-ring: 0 0 0 3px rgba(109, 74, 255, 0.35);
}

.surface-dark {
  --color-bg: var(--ink-950);
  --color-surface: var(--ink-900);
  --color-text: var(--white);
  --color-text-muted: var(--ink-300);
  --color-border: rgba(255, 255, 255, 0.14);
}
```

## 8. Pendientes y riesgos

- **Nombre y marca registrada:** Shopeeclik se parece a Shopee. Verifica el registro de marcas en tu país (en Chile, INAPI) y busca asesoría legal antes de invertir en el logo definitivo.
- **Logo definitivo:** el icono propuesto es un punto de partida; un diseñador puede refinar proporciones, esquinas y el logotipo.
- **Contraste:** los ratios de la sección 3 son estimaciones; valida con herramienta.
- **Fuentes:** confirma la licencia y el método de carga (autoalojada o CDN) según tus políticas de privacidad.
- **Ilustración y fotografía:** falta definir un estilo para imágenes de producto e ilustración.