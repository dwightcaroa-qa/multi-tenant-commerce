# Línea base H0 — 2026-12-05

## Alcance y reproducibilidad

- Sitio medido: [https://shopeeclik.lovable.app/](https://shopeeclik.lovable.app/), dominio público confirmado por el usuario.
- Herramienta: Lighthouse 13.7.0, auditorías móvil y escritorio; ejecución el 2026-12-05 a las 16:18 UTC y 16:19 UTC.
- Código local de referencia: rama `docs/baseline-decisions`, commit `fa079765e8d2fbecdde49892606b6d665d20ab0d`.
- No se verificó que el despliegue público corresponda exactamente a ese commit; tratar estas cifras como línea base del sitio publicado, no como medición aislada de ese SHA.
- Comandos usados:

  ```powershell
  npx --yes lighthouse@13.7.0 https://shopeeclik.lovable.app/ --chrome-flags="--headless --no-sandbox" --output=json --only-categories=performance,accessibility,best-practices,seo
  npx --yes lighthouse@13.7.0 https://shopeeclik.lovable.app/ --preset=desktop --chrome-flags="--headless --no-sandbox" --output=json --only-categories=performance,accessibility,best-practices,seo
  ```

- `npm run build` finalizó correctamente, con avisos de obsolescencia para `createServerFn().inputValidator()`. No se usaron las métricas de desarrollo como línea base: `vite preview` esperaba `dist/server/server.js`, pero el build genera un Worker Cloudflare en `.output`; al servirlo localmente, la ruta principal respondió HTTP 500 y mostró el fallback “No se pudo conectar con las tiendas”.

## Lighthouse

| Métrica | Móvil | Escritorio |
| --- | ---: | ---: |
| Rendimiento | 53 | 62 |
| Accesibilidad | 90 | 89 |
| Buenas prácticas | 100 | 100 |
| SEO | 100 | 100 |
| First Contentful Paint | 2.1 s | 0.9 s |
| Largest Contentful Paint | 2.1 s | 0.9 s |
| Total Blocking Time | 6,390 ms | 1,140 ms |
| Cumulative Layout Shift | 0.166 | 0.01 |
| Speed Index | 6.7 s | 3.0 s |
| Time to Interactive | 9.1 s | 2.3 s |
| Peso total transferido | 712 KiB | 990 KiB |

Las mediciones son una sola ejecución por perfil y pueden variar con la red y el contenido publicado. TBT es alto en ambos perfiles; CLS móvil supera 0.1. El LCP observado fue menor a 2.5 s, pero no compensa el bloqueo del hilo principal.

## Revisión responsive y visual

La página se inspeccionó en 390×900, 768×900 y 1440×900, con desplazamiento horizontal al inicio. No se detectó overflow horizontal; el ancho de documento coincide con el área útil del navegador, descontando la barra vertical.

| Viewport | Ancho útil y ancho de documento | Alto del documento | Imágenes cargadas |
| --- | ---: | ---: | ---: |
| 390×900 | 375 px | 8,793 px | 15/15 |
| 768×900 | 753 px | 5,447 px | 15/15 |
| 1440×900 | 1,425 px | 3,452 px | 15/15 |

En las tres vistas se observó un `h1`. No hubo errores de consola ni errores de página durante la inspección. En móvil, las acciones principales se apilan y el encabezado se compacta; en escritorio, el hero se distribuye junto a la vista previa de la tienda.

Se tomaron capturas de las tres vistas en el navegador integrado; quedan adjuntas a esta sesión, pero la herramienta no ofrece una ruta de exportación al repositorio.

## Hallazgos priorizados

### Accesibilidad

- Lighthouse falla contraste en 4 elementos. Ejemplos: `#155dfc` sobre `#dce4fd` alcanza 4.13:1 frente al mínimo 4.5:1; `#d1dcfb` sobre blanco alcanza 1.36:1 frente al mínimo 3:1 para texto grande.
- El meta viewport declara `maximum-scale=1`, que impide ampliar la página en móviles.
- El enlace visible “Crear Mi Tienda” en el directorio tiene `aria-label="Iniciar sesión"`; su nombre accesible no incluye el texto visible.

### Confianza y contenido público

- La landing muestra “4 tiendas activas hoy” y afirma “Sin comisiones por venta • 100% tuyo”. Confirmar que el dato y la promesa comercial siguen siendo correctos antes de tratarlos como copy aprobado; véase [decisiones pendientes](./decisiones.md).
- El directorio muestra una tarjeta llamada “Segundo Paso (prueba)”. El código designa `segundo-paso` como tienda demo oficial en [`src/lib/demo-store.ts`](../src/lib/demo-store.ts); confirmar si el sufijo “(prueba)” es intencional en la experiencia pública, sin crear ni volver a sembrar otra tienda.
- La URL publicada y la URL documentada aún deben alinearse: el [README](../README.md) conserva `codigo56.lovable.app`; dejar la actualización para H1.

### Priorización sugerida para los siguientes hitos

1. Resolver el contenido comercial y la exposición de tiendas de prueba en H1.
2. Corregir contraste, zoom y nombres accesibles como parte de H4/H5.
3. Investigar TBT y CLS móvil, priorizando tareas largas de JavaScript y cambios de layout; volver a medir con el mismo perfil de Lighthouse.

## Límites

La prueba se hizo sobre el sitio publicado y no valida flujos autenticados, pedidos, pagos, mensajes de WhatsApp ni datos privados. No se hicieron mutaciones ni cambios de código de producto en H0.
