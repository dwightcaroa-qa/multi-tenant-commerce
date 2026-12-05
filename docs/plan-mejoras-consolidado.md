# Shopeeclik: plan consolidado de mejoras por hitos

Fecha de consolidación: 2026-12-05. Este documento combina el plan de mejoras de la landing compartido por Dwight con los hitos ya acordados para el proyecto. El archivo original de Descargas se conserva sin cambios.

Actualización 2026-12-05: se añaden los hallazgos de la revisión visual (sección 2), el cierre pendiente de H0.5, el prompt base y un prompt por hito (sección 4).

## 1. Estado actual

### Completado

- **Flujo de ramas Lovable:** documentado en `README.md`; el PR #3 se integró en `main`. Se mantiene el acuerdo de revisión mediante PR porque el repositorio privado no permite protección de ramas.
- **Tienda y cuenta QA:** tienda `Shopeeclick QA` creada en el backend actual de producción; el usuario confirmó que pudo acceder con una cuenta distinta de la maestra. No se han creado pedidos ni enviado mensajes de WhatsApp.
- **Publicación pública desactualizada:** se resolvió al publicar la versión actual. El dominio canónico `https://shopeeclik.lovable.app` está confirmado; la referencia antigua del README se actualizará en H1.
- **H0 — línea base y decisiones:** completado y mergeado mediante el PR #4. La evidencia está en [`docs/baseline.md`](./baseline.md) y las decisiones en [`docs/decisiones.md`](./decisiones.md).
- **Guía de marca inicial:** disponible en la rama `feat/shopeeclick-branding`, commit `dfe2bdb`, sin PR ni merge a `main`: [guía de marca](<./Shopeeclik guía de marca, dirección B (Crece contigo).md>). Recomendación: normalizar su ubicación a `docs/brand.md` (un solo archivo, sin copias) y actualizar los enlaces, para que cualquier agente la encuentre por una ruta estable.

### Capacidades existentes que el plan debe reutilizar

- Los pedidos se crean mediante RPC; las transiciones de estado administran reservas y ventas.
- Variantes, opciones normalizadas y entrada masiva de combinaciones ya existen en el catálogo.
- La analítica de visitas está implementada con contadores por tienda y lectura autenticada con alcance de tienda.
- Los datos de productos, opciones y atributos pertenecen a cada tienda; no se deben mezclar datos entre tenants.
- La designación de la tienda demo oficial vive en la configuración de demo, segura para el navegador; mostrarla nunca debe resembrar ni sobrescribir su catálogo o marca.
- Los enlaces compartibles ya resuelven los orígenes de preview y locales al origen público publicado, y conservan los dominios propios de producción.
- La auditoría fuente verificó un solo `h1`, meta description y texto `alt` en las imágenes; volver a comprobarlo contra la línea base actual antes de abrir trabajo correctivo.

Antes de programar H6, comprobar cada función en el código para no duplicar capacidades que ya están implementadas.

### Restricciones de trabajo

- Una rama por hito, creada desde el `main` actualizado; revisión humana y PR antes de integrar.
- No publicar desde una rama de trabajo sin revisión. Cambiar la rama activa de Lovable solo tras sincronizar los cambios pendientes.
- No editar directamente migraciones de `supabase/migrations/` ni `drizzle/`; si un hito necesita cambios de esquema, pedirlos a Lovable y revisar las políticas resultantes.
- No editar archivos cuyo encabezado indique que son generados automáticamente.
- La tienda QA está en producción y su escaparate puede ser público. No probar cambios de esquema, concurrencia ni flujos destructivos allí.
- No crear pedidos ni enviar mensajes reales de WhatsApp sin autorización específica. Las pruebas deben usar datos sintéticos y cancelar los pedidos de prueba.
- No inventar precios, métricas, testimonios, promesas ni textos legales. Dejar decisiones pendientes claramente identificadas.
- No tocar el bloque entre `LOVABLE:BEGIN` y `LOVABLE:END` de `AGENTS.md`; las reglas del proyecto van fuera de él.

## 2. Hallazgos de la revisión visual (2026-12-05)

Revisión hecha sobre `localhost:3000` en escritorio (1408 px) y móvil (390 px, iframe). No se verificó qué rama estaba sirviendo ese entorno.

### Resuelto en la última revisión

| Hallazgo                                                           | Estado                                          |
| ------------------------------------------------------------------ | ----------------------------------------------- |
| Título y etiqueta de la banda oscura ilegibles (tinta sobre tinta) | Corregido: texto blanco, contraste 18:1         |
| Botones primarios con texto oscuro sobre violeta                   | Corregido: texto blanco, 5,2:1                  |
| Insignias de producto ilegibles                                    | Corregido: 7,2:1                                |
| Botones de WhatsApp sin el verde de marca                          | Corregido: `--whatsapp` con texto oscuro, 8,7:1 |
| `maximum-scale=1` en el meta viewport                              | Corregido: el zoom funciona                     |
| Sin `og:image` ni `twitter:card`                                   | Presentes                                       |

### Pendiente

| Hallazgo                                                                                                                                                                   | Hito                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Header con dos botones fuertes (WhatsApp verde sólido y "Crear Mi Tienda" violeta); la guía pide un solo primario por vista                                                | H0.5                                        |
| Footer: "Atención por WhatsApp" como botón sólido dentro de una columna de enlaces                                                                                         | H0.5                                        |
| `<head>` con iconos antiguos en formato `data:`; los archivos nuevos (`favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`) existen pero no son los enlaces principales | H0.5                                        |
| Imagen Open Graph (1200x630) no sigue la guía: fondo claro, wordmark escrito "shopee clik" con espacio, tipografía de respaldo, titular en lugar del lema                  | H0.5, sujeto a la validación legal del logo |
| `og:image` apunta a `shopeeclik.lovable.app/og-image.png`, que no cargó desde la revisión; probablemente falta desplegar el archivo                                        | H1 / publicación                            |
| Métricas "4 negocios / 43 productos" y tiendas de prueba visibles (directorio, mockup del hero, footer)                                                                    | H1                                          |
| URL `shopeeclik.lovable.app` mostrada en el mockup y el paso 2; `README.md` con `codigo56.lovable.app`                                                                     | H1                                          |
| Página móvil de ~8.860 px, tarjetas en una sola columna                                                                                                                    | H2 / H4                                     |
| Móvil: enlaces de navegación y footer de ~18 px de alto y botón "Crear" de 36 px; sin CTA fijo                                                                             | H3 / H4                                     |
| Imagen de producto en blanco al saltar de golpe a la vitrina en móvil (probable carga diferida; sin confirmar con scroll normal)                                           | H4                                          |
| Sin precios, FAQ ni sección de beneficios; mensaje "Cobros directos / Sin cobro por transacción" ambiguo                                                                   | H2                                          |
| Landing mezcla vendedor y comprador (directorio y vitrina con "Pedir por WhatsApp")                                                                                        | H2                                          |
| "Shopeeclik" vs "Shopeeclick" en la tienda QA y textos                                                                                                                     | H1                                          |

### Discrepancia a resolver

El estado de H0.5 dice que el logo, el favicon, el apple-touch-icon y la imagen Open Graph están pospuestos. En la revisión visual el logo nuevo, el favicon, el apple-touch-icon y la imagen Open Graph ya aparecían. Hay que confirmar si esos activos están en la rama de trabajo sin revisar, o si se decide retirarlos hasta validar el nombre.

## 3. Decisiones abiertas

Resolver en H0 o conservar como pendientes con responsable:

| Decisión                                                                                                               | Estado                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Modelo de precios y qué significa exactamente "sin comisión"                                                           | Pendiente                                                                               |
| Dominio canónico                                                                                                       | Resuelto: `https://shopeeclik.lovable.app`; ver [`docs/decisiones.md`](./decisiones.md) |
| País y moneda objetivo; el plan original propone CLP, pero debe confirmarse                                            | Pendiente                                                                               |
| Métodos de pago que se ofrecerán y cuáles ocurren fuera de Shopeeclik                                                  | Pendiente                                                                               |
| Términos, privacidad, contacto y redes oficiales                                                                       | Pendiente                                                                               |
| Alcance de soporte y mensajes comerciales                                                                              | Pendiente                                                                               |
| Confirmación legal del nombre Shopeeclik y del logo antes de invertir en la marca final                                | Pendiente                                                                               |
| Tienda demo oficial: nombre público y contenido (hoy aparece como "Segundo Paso (prueba)")                             | Pendiente                                                                               |
| Conservar o retirar los activos de marca ya implementados (logo, favicon, imagen Open Graph) hasta la validación legal | Pendiente                                                                               |

El dominio canónico ya está confirmado, pero el `README.md` todavía enumera `codigo56.lovable.app`; actualizar la referencia en H1.

## 4. Prompts por hito

### Cómo usarlos

1. Crear la rama del hito desde el `main` actualizado.
2. Pegar el prompt base y, debajo, el prompt del hito.
3. Revisar el diff y las capturas antes de abrir el PR. Un hito no empieza hasta integrar el anterior.
4. Si el agente necesita esquema, políticas o secretos, debe detenerse y devolver el mensaje exacto para Lovable.

### Prompt base de contexto

```
Contexto: Shopeeclik es un SaaS multi-tenant para emprendedores. Cada tienda vive en /tienda/$slug (URL canónica; no cambies slugs asignados) con su catálogo; los pedidos se crean por RPC y después se abre WhatsApp. Stack probable según la estructura del repo (confírmalo al explorar): TanStack, Vite, Supabase con Drizzle, Cloudflare y bun.

Antes de modificar nada, lee AGENTS.md, README.md, roadmap.md y docs/ (baseline.md, decisiones.md, brand.md). Resume en 10 líneas el stack, la estructura y cómo se ejecuta en local.

Reglas:
- Una rama por hito creada desde el main actualizado; commits pequeños. Nada de force-push, rebase, amend ni squash de historial publicado. No publiques desde la rama de trabajo.
- No edites supabase/migrations/ ni drizzle/. Si un cambio necesita esquema, políticas o secretos, detente y dime el mensaje exacto que debo enviar a Lovable.
- No edites archivos con encabezado de generados automáticamente ni el bloque LOVABLE de AGENTS.md.
- No mezcles datos entre tenants. Toda autorización sigue ligada a store_memberships y a las comprobaciones existentes.
- No crees pedidos ni envíes mensajes reales de WhatsApp. Usa datos sintéticos y cancela los pedidos de prueba. No pruebes esquema, concurrencia ni flujos destructivos en la tienda QA de producción.
- No inventes precios, métricas, testimonios, promesas ni textos legales: deja un TODO visible y pregúntame.
- Reutiliza capacidades existentes antes de crear otras. Español neutro, mobile-first, contraste AA.
- Usa los tokens de docs/brand.md; ningún color ni fuente suelta fuera del archivo de tokens.
- Al terminar: archivos tocados, cómo probar, capturas a 390, 768 y 1440 px y qué quedó pendiente.
```

### H0. Línea base y decisiones

Completado (PR #4). No requiere prompt.

### H0.5. Identidad de marca: cierre pendiente

**Objetivo:** cerrar los puntos que la revisión visual dejó abiertos, sin ampliar el alcance de marca.

**Trabajo**

- Header: "Asesor WhatsApp" pasa a estilo secundario (borde verde de WhatsApp, texto tinta, fondo transparente) para que "Crear Mi Tienda" sea el único botón primario.
- Footer: "Atención por WhatsApp" pasa a enlace de texto con icono.
- Instrucciones del repositorio: añadir a `AGENTS.md`, fuera del bloque de Lovable, la sección "Marca y UI" (texto abajo) y, si existen `.github/copilot-instructions.md` o `CLAUDE.md`, una línea que remita a `AGENTS.md` y `docs/brand.md`.
- Activos de marca (solo si se decide conservarlos en esta rama): dejar en el `<head>` únicamente `favicon.svg`, `favicon-32.png` y `apple-touch-icon.png`; rehacer la imagen Open Graph según la guía (fondo tinta, wordmark sin espacio, lema "Empieza hoy. Crece con nosotros."). Si siguen pospuestos, no tocarlos.
- Verificar que no queden colores hardcodeados fuera del archivo de tokens.

**Aceptación:** un solo botón primario por vista; contraste AA sin errores en axe; `AGENTS.md` remite a `docs/brand.md`; sin colores hardcodeados fuera de los tokens.

Sección para `AGENTS.md` (al final del archivo, fuera del bloque de Lovable):

```
## Marca y UI

- Antes de tocar cualquier interfaz, lee docs/brand.md. Es la fuente de verdad de colores, tipografía, logo y tono de Shopeeclik.
- Usa solo los tokens definidos allí; no escribas colores ni fuentes sueltas en componentes.
- Un solo botón primario por vista. Los botones que abren WhatsApp usan --whatsapp con texto --on-whatsapp.
- No inventes cifras, testimonios, precios ni textos legales: deja un TODO y pregunta.
- Verifica contraste AA con axe antes de dar un cambio por terminado.
```

Prompt:

```
Hito H0.5 (cierre). Rama: feat/shopeeclick-branding. Lee docs/brand.md y sigue su sección Reglas para agentes.

1) Header. 'Asesor WhatsApp' pasa a estilo secundario: borde --whatsapp, texto --ink-950, fondo transparente, icono de WhatsApp. 'Crear Mi Tienda' queda como único botón primario. Los botones 'Pedir por WhatsApp' de las tarjetas mantienen el relleno --whatsapp.
2) Footer. 'Atención por WhatsApp' pasa a enlace de texto con icono, sin relleno.
3) AGENTS.md. Añade la sección 'Marca y UI' al final, FUERA del bloque LOVABLE:BEGIN/END. Si existen .github/copilot-instructions.md o CLAUDE.md, añade una línea que remita a AGENTS.md y docs/brand.md; si no existen, no los crees sin preguntarme.
4) Activos. Solo si te confirmo que se conservan: en el head deja únicamente favicon.svg, favicon-32.png y apple-touch-icon.png (elimina los <link rel='icon'> en formato data: y comprueba que no se reinyectan desde la configuración del framework) y rehaz la imagen Open Graph 1200x630 según la guía (fondo --ink-950, icono, wordmark 'shopeeclik' sin espacio, lema 'Empieza hoy. Crece con nosotros.' en Plus Jakarta Sans 800, detalle en --lime-400, fuentes embebidas). Si no te lo confirmo, no toques los activos y dime dónde se inyectan.
5) Verificación. grep de hex y rgb en src/ para confirmar que no quedan colores fuera del archivo de tokens; axe sin errores de contraste; capturas antes y después a 390 y 1440 px.
No cambies textos ni estructura de la página.
```

### H1. Higiene de datos y confianza

**Objetivo:** que la web pública no muestre tiendas, métricas ni contenido de prueba como si fueran clientes reales.

**Trabajo**

- Excluir las tiendas de prueba del directorio, la landing, el footer ("Tiendas activas") y los contadores. Reutilizar primero los mecanismos actuales de designación demo (lista explícita en la configuración de demo, segura para el navegador). Si hace falta un campo nuevo, coordinarlo con Lovable y revisar las políticas resultantes; no añadir migraciones directamente.
- Conservar la vitrina demo oficial, claramente identificada y enlazada; nunca reseedearla ni sobrescribir su catálogo o marca.
- Unificar "Shopeeclik" en los textos visibles y corregir "Shopeeclick".
- Dominio: reutilizar la lógica existente que resuelve los orígenes de preview y locales al origen público publicado, conservando los dominios propios de producción. Aplicarla al mockup del hero, al paso 2 de "Cómo funciona", a `og:image`/`twitter:image` y a los `canonical`. No añadir una variable nueva si ya existe un mecanismo equivalente. Actualizar la referencia obsoleta del `README.md`.
- Comprobar que `https://shopeeclik.lovable.app/og-image.png` responde tras publicar.
- No mostrar cifras bajas o ambiguas ni testimonios inventados.

**Aceptación:** los tenants de QA no aparecen en superficies públicas de descubrimiento ni en cifras comerciales; la demo oficial sigue funcionando; las URLs salen de una configuración compartida.

Prompt:

```
Hito H1: higiene de datos y confianza. Rama: feat/public-data-hygiene. No cambies la estructura de la página ni los textos de marketing (eso es H2).

1) Tiendas de prueba. NO crees migraciones ni edites supabase/migrations/ o drizzle/. Excluye las tiendas de prueba (Shopeeclik QA y las marcadas como prueba) del directorio, la landing, el footer 'Tiendas activas' y los contadores mediante una lista explícita en la configuración existente de la tienda demo (módulo seguro para el navegador). Si de verdad hace falta un campo en la base de datos, dime el mensaje exacto para Lovable. No modifiques el catálogo ni la marca de la tienda demo oficial; pregúntame cuál es si no está claro.
2) Métricas. Calcula las cifras de la banda solo con tiendas reales. Si hay menos de 10 negocios reales, no muestres esa banda y sustitúyela por 4 beneficios (sin comisión por venta, catálogo ilimitado, pedidos por WhatsApp, listo en minutos) con los componentes y tokens existentes. No inventes cifras.
3) Marca. Unifica 'Shopeeclik' en la UI y el código visible (grep de 'Shopeeclick').
4) Dominio. Reutiliza la lógica existente que resuelve los orígenes de preview y locales al origen público publicado (conserva dominios propios de producción). Úsala en el mockup del hero, el paso 2 de 'Cómo funciona', og:image, twitter:image y canonical. No añadas una variable nueva si ya existe un mecanismo equivalente. Actualiza la referencia obsoleta de README.md (codigo56.lovable.app).
5) Verificación. Ninguna tienda de prueba en /, /directorio ni en el footer; la demo oficial sigue accesible; sin 'Shopeeclick' en la UI; las URLs salen de la configuración; axe sin errores de contraste. Capturas antes y después a 390 y 1440 px en docs/screenshots/h1/.
```

### H2. Estructura y copy de la landing

**Objetivo:** enfocar la landing en quien vende y responder objeciones antes del registro.

**Trabajo**

- Orden propuesto: Hero → Cómo funciona → Beneficios → Casos reales aprobados → Precios → FAQ → CTA final.
- Mover directorio y vitrinas a `/directorio`; no usar tiendas de prueba como casos.
- Explicar con precisión inventario, variantes, link de tienda, pedidos por WhatsApp y pago directo al vendedor, según funciones verificadas.
- Crear precios y FAQ solo después de resolver las decisiones de H0; dejar TODO visible en desarrollo si faltan datos.
- Recortar copy repetido y reducir la altura móvil de referencia de ~8.800 px a menos de 5.000 px sin ocultar información necesaria.

**Aceptación:** cada sección tiene un objetivo claro, el contenido es veraz y no contiene cifras, precios, testimonios ni promesas sin verificar.

Prompt:

```
Hito H2: estructura y copy de la landing, enfocada en el VENDEDOR. Rama: feat/landing-content.

1) Reordena la landing: Hero, Cómo funciona, Beneficios, Casos de uso aprobados, Precios, FAQ, CTA final. Mueve 'Tiendas disponibles' y 'Vitrina de Productos Destacados' a /directorio. En la landing, solo casos reales aprobados por mí (si no hay, deja un placeholder con TODO).
2) Beneficios: máximo 6 tarjetas basadas SOLO en funciones que existen (verifícalo en el código y en el panel): catálogo, variantes, link único de tienda, pedidos por WhatsApp, panel, analítica de visitas.
3) Precios y FAQ: lee docs/decisiones.md. Si faltan decisiones (modelo de precios, qué significa 'sin comisión', métodos de pago), no escribas contenido: deja el componente con TODO visible en desarrollo y dime qué falta. FAQ accesible (acordeón) con las preguntas que se puedan responder con hechos verificados.
4) Copy: reescribe hero y 'Cómo funciona' siguiendo la sección Tono de docs/brand.md, y aclara cómo paga el comprador al vendedor sin afirmar que Shopeeclik procesa pagos. Propón 3 titulares y aplica el mejor.
5) Meta: la altura móvil de la landing baja de ~8.800 px a menos de 5.000 px sin ocultar información necesaria.
No inventes cifras, precios ni testimonios.
```

### H3. Conversión, acceso y onboarding

**Objetivo:** un camino claro desde "Crear mi tienda" hasta una tienda configurada, sin confundir al dueño con el comprador.

**Trabajo**

- Un CTA primario en el header; "Ingresar" como enlace secundario.
- Aclarar que el enlace de acceso abre el login y no concede permisos. Resolver la duplicación del enlace global y el enlace por tienda; toda autorización sigue ligada a `store_memberships` y las comprobaciones actuales.
- Diseñar onboarding por pasos para nombre, WhatsApp, rubro y logo opcional, con vista previa del enlace. No cambiar el modelo de provisión de tenants sin decisión explícita.
- Mostrar en registro un checklist de contraseña en tiempo real que refleje la política real de Supabase Auth; comprobar esa política antes de definir requisitos.
- Dar feedback claro en español para los requisitos incumplidos sin exponer errores internos ni revelar si existe una cuenta.
- Mantener `/auth` y `/admin` funcionando para usuarios actuales; instrumentar los CTA solo con analítica aprobada y sin datos personales innecesarios.
- Móvil: CTA fijo inferior que aparece al salir del hero y se oculta cerca del CTA final.

**Aceptación:** el usuario entiende a dónde lo lleva cada enlace; el onboarding conserva los datos y termina en un destino válido; los mensajes explican el siguiente paso.

Prompt:

```
Hito H3: conversión, acceso y onboarding. Rama: feat/conversion-onboarding. No cambies el modelo de provisión de tenants ni toques migraciones.

1) Header: 'Crear mi tienda' único primario; 'Ingresar' como enlace de texto.
2) Acceso: documenta qué hace cada enlace de acceso (global y por tienda), aclara en la UI que abre el login y no concede permisos, y resuelve la duplicación sin alterar la autorización (store_memberships y comprobaciones actuales).
3) Onboarding por pasos (nombre de tienda, WhatsApp con validación de formato internacional, rubro, logo opcional) con vista previa del enlace y del mensaje de pedido. Usa el flujo de provisión existente; si hace falta cambiar el backend, detente y dime el mensaje para Lovable. Conserva los datos entre pasos y termina en un destino válido.
4) Registro: lee la política real de contraseñas de Supabase Auth y construye un checklist en tiempo real que la refleje. Mensajes en español, sin exponer errores internos ni revelar si una cuenta existe.
5) Móvil: CTA fijo inferior tras el hero, oculto cerca del CTA final, sin tapar contenido ni controles; objetivos táctiles de 44 px.
6) Analítica: instrumenta los CTA solo si hay un proveedor aprobado en docs/decisiones.md; si no, deja la capa preparada sin enviar nada.
Mantén /auth y /admin funcionando para usuarios actuales. Pruebas con datos sintéticos.
```

### H4. UI, sistema de diseño y móvil

**Objetivo:** interfaz coherente, legible y cómoda en pantallas pequeñas.

**Trabajo**

- Reutilizar los tokens de H0.5 en lugar de definir una paleta paralela.
- Objetivos táctiles de al menos 44 × 44 px, buscador visible y de ancho suficiente, texto auxiliar legible y navegación móvil consistente.
- Revisar tarjetas de producto: proporción de imagen, `object-fit`, títulos de dos líneas, placeholder y skeleton.
- Investigar la imagen en blanco durante scroll rápido y evitar saltos de layout.
- Evaluar carruseles horizontales con scroll-snap solo si mejoran realmente el uso frente a listas; no aplicarlos indiscriminadamente.
- Añadir demo interactiva del hero solo si no degrada rendimiento ni accesibilidad.

**Aceptación:** vistas verificadas a 390, 768 y 1440 px; sin desbordamiento horizontal; controles táctiles >=44 px; imágenes y estados de carga fiables.

Prompt:

```
Hito H4: UI, sistema de diseño y móvil. Rama: feat/responsive-design-system. Reutiliza los tokens de docs/brand.md; no crees una paleta paralela.

1) Táctil: todos los enlaces y botones miden al menos 44x44 px (incluye navegación, footer y 'Abrir tienda'); el buscador de tiendas se ve completo en móvil, con su placeholder.
2) Tarjetas de producto: aspect-ratio fijo, object-fit cover, título a 2 líneas con line-clamp y title, placeholder si falla la imagen y skeleton de carga. Normaliza capitalización y estilo de las insignias.
3) Imágenes en blanco: reproduce el problema (en móvil, al saltar a la vitrina o hacer scroll rápido), identifica la causa (carga diferida, dimensiones, hidratación) y corrígela sin saltos de layout (CLS < 0,1).
4) Carruseles con scroll-snap: evalúa con evidencia (capturas y pruebas de uso a 390 px) si mejoran frente a listas; aplícalos solo donde mejoren y justifícalo.
5) Hero interactivo: solo si no empeora rendimiento ni accesibilidad; si lo empeora, descártalo y explica por qué.
6) Texto auxiliar de al menos 12 px y contraste AA.
Verifica a 390, 768 y 1440 px, sin desbordamiento horizontal. Guarda capturas antes y después en docs/screenshots/h4/.
```

### H5. Accesibilidad, SEO y rendimiento

**Objetivo:** facilitar el uso, la búsqueda y el compartir sin degradar tiempos de carga.

**Trabajo**

- Revisar foco visible, teclado, nombres accesibles, jerarquía de encabezados y `prefers-reduced-motion`; confirmar que no queden restricciones de zoom.
- Completar Open Graph/Twitter Cards con `og:image` 1200×630 y metadatos dinámicos por tienda; configurar canonical, sitemap, robots y datos estructurados cuando proceda.
- Optimizar imágenes con dimensiones explícitas, formatos modernos y carga diferida bajo el pliegue.
- Añadir Términos, Privacidad y contacto únicamente con contenido aprobado; usar TODO, no inventar texto legal.
- Ejecutar axe y Lighthouse y comparar con H0.

**Aceptación:** cero violaciones graves/críticas de axe en flujos acordados; Lighthouse móvil >=90 en Accesibilidad, SEO y Best Practices, >=85 en Performance; CLS <0,1. Documentar excepciones justificadas.

Prompt:

```
Hito H5: accesibilidad, SEO y rendimiento. Rama: feat/accessibility-seo-performance.

1) Accesibilidad: corre axe en landing, directorio, una tienda, autenticación y panel; corrige todo lo grave y crítico. Revisa foco visible, teclado completo, nombres accesibles, jerarquía de encabezados (un solo h1 por página), prefers-reduced-motion y que no haya restricciones de zoom.
2) SEO: metadatos por página y dinámicos por tienda (nombre, descripción, imagen), Open Graph y Twitter Cards con URL absoluta tomada de la lógica de dominio existente, canonical, sitemap.xml, robots.txt y datos estructurados (Organization y WebSite en la landing; Store/Product en tiendas) solo si los datos son verídicos.
3) Rendimiento: imágenes con width/height, formatos modernos y carga diferida bajo el pliegue; precarga del recurso LCP; sin saltos de layout.
4) Legal: crea páginas de Términos, Privacidad y contacto SOLO con contenido que yo apruebe; si no existe, páginas con TODO y avísame. No inventes cláusulas.
5) Compara Lighthouse y axe contra docs/baseline.md. Metas: móvil >=90 en Accesibilidad, SEO y Best Practices, >=85 en Performance, CLS < 0,1. Documenta excepciones justificadas.
```

### H6a. Compartir y analítica de producto

**Objetivo:** facilitar que cada tienda comparta su enlace y entender el rendimiento de forma privada.

**Trabajo pendiente**

- QR descargable, copiar enlace y compartir con Web Share API más fallback.
- "Hecho con Shopeeclik" discreto y configurable según una decisión de plan futuro.
- Añadir, si se aprueba, clics a WhatsApp y vistas de producto a la analítica existente; sin identificar compradores ni cruzar tiendas.
- Ampliar `/admin` con métricas útiles solo después de definir eventos, retención y significado de cada cifra.

**Reutilizar:** el contador de visitas por tienda ya existe; no duplicarlo.

Prompt:

```
Hito H6a: compartir y analítica de producto. Rama: feat/store-sharing-analytics. Reutiliza la analítica de visitas existente; no la dupliques.

1) Antes de escribir código, entrega un resumen de lo que ya existe (contadores, lecturas con alcance de tienda) y de qué eventos nuevos se proponen.
2) En el panel de cada tienda: QR descargable (PNG o SVG), copiar enlace y compartir con Web Share API y fallback. El enlace sale de la lógica de dominio existente y respeta el slug asignado.
3) 'Hecho con Shopeeclik' discreto en las tiendas, con enlace a la landing con parámetros UTM, detrás de un flag de configuración (no cobres ni limites aún).
4) Eventos nuevos (clic a WhatsApp, vista de producto): solo si los apruebo. Si requieren esquema o políticas nuevas, detente y dame el mensaje para Lovable, incluidas las políticas de acceso esperadas. Sin identificar compradores ni cruzar tiendas.
5) Pruebas que demuestren que un administrador solo ve datos de su propia tienda (datos sintéticos, sin tocar la tienda QA de producción).
```

### H6b. Catálogo, pedidos y seguridad

**Objetivo:** completar capacidades faltantes y proteger inventario y pedidos.

**Trabajo pendiente, confirmar gaps antes de implementar**

- Opciones y extras, disponibilidad/horarios, entrega por zonas y guía de tallas.
- Cupones/descuentos y estados de agotado, si siguen siendo necesidades prioritarias.
- Definir vencimiento/liberación de reservas y límites contra abuso; probar concurrencia con staging.
- Probar cancelación y liberación de stock en staging; en producción, solo con datos sintéticos y autorización expresa.

**Reutilizar:** variantes y combinaciones masivas, historial de precio, RPC de creación de pedidos y RPC de estados ya existen. No reescribirlos como parte del plan.

Prompt:

```
Hito H6b: catálogo, pedidos y seguridad. Rama: feat/catalog-orders-safety. NO implementes todavía: primero un análisis de brechas.

1) Revisa el código y entrega una tabla de lo que YA existe y lo que falta entre: opciones y extras, disponibilidad y horarios, entrega por zonas, guía de tallas, cupones y descuentos, estado de agotado, vencimiento y liberación de reservas, y límites contra abuso. No reescribas variantes, historial de precio ni las RPC de pedidos y estados.
2) Para cada brecha: esfuerzo estimado, si requiere esquema o políticas (y entonces el mensaje exacto para Lovable) y riesgo para inventario o aislamiento entre tenants.
3) Propón un orden de implementación y espera mi aprobación antes de programar.
4) Plan de pruebas: concurrencia, cancelación y liberación de stock se prueban SOLO en staging; en producción únicamente con datos sintéticos y con mi autorización expresa. No crees pedidos reales ni abras WhatsApp.
```

### H6c. Marca propia, pagos e importación

**Objetivo:** ampliar personalización e integraciones después de cerrar decisiones de negocio.

**Trabajo sujeto a H0**

- Tema por tienda y dominio personalizado o subdominio, preservando aislamiento y almacenamiento privado de imágenes.
- Datos de pago del vendedor en el flujo de pedido o integraciones locales, solo tras definir país, moneda, responsable y alcance; no asumir que Shopeeclik procesa pagos.
- Onboarding asistido por IA e importación desde planilla o redes: dejar como exploratorio hasta revisar privacidad, coste, riesgos y demanda.

Prompt:

```
Hito H6c: marca propia, pagos e importación. Rama: feat/tenant-branding-payments. Este hito es de DISEÑO: no escribas código de producto hasta que yo cierre las decisiones de docs/decisiones.md (país, moneda, métodos de pago, responsable de los cobros).

1) Entrega una propuesta técnica por bloque: (a) tema por tienda y dominio propio o subdominio, preservando la marca propia de cada tenant y el almacenamiento privado de imágenes; (b) datos de pago del vendedor en el flujo de pedido o integraciones locales, sin asumir que Shopeeclik procesa pagos; (c) onboarding asistido por IA e importación (modelos solo mediante la pasarela de Lovable, sin claves en el navegador).
2) Para cada bloque: alcance mínimo, qué requiere cambios de esquema, políticas o secretos en Lovable (con el mensaje exacto), riesgos de privacidad y coste, y qué decisiones de negocio faltan.
3) Espera mi aprobación antes de implementar cualquier cosa.
```

### H7. Pruebas automatizadas y cierre

**Objetivo:** verificar criterios de aceptación y prevenir regresiones antes de integrar cada hito.

**Trabajo**

- Playwright TypeScript para escritorio y móvil: navegación, CTA, FAQ, directorio, onboarding y flujos de administración.
- axe en landing, directorio, tienda, autenticación y panel; regresión visual a 390, 768 y 1440 px.
- Verificar aislamiento multi-tenant, acceso como dueño, pedidos y cancelación sin abrir ni enviar WhatsApp.
- Revisar rendimiento, componentes sin uso con evidencia, lint, typecheck y build.
- Ejecutar los flujos que dependan de base de datos en staging.
- Generar informe final comparando resultados con `docs/baseline.md`.

**Aceptación:** suite en CI <5 minutos; umbrales Lighthouse de H5; criterios de cada hito comprobados y pendientes listados.

Prompt:

```
Hito H7: pruebas automatizadas y cierre. Rama: test/e2e-acceptance-quality.

1) Configura Playwright con TypeScript y dos proyectos (escritorio 1440x900 y móvil 390x844). Usa Page Object Model, selectores por rol, texto o data-testid y sin esperas fijas.
2) Pruebas: navegación y menú móvil, CTA hasta el inicio del onboarding, FAQ, directorio y búsqueda, y administración del dueño. En el flujo 'Pedir por WhatsApp', intercepta la navegación a wa.me y comprueba número y texto codificados; nunca abras WhatsApp ni envíes mensajes.
3) Datos: solo sintéticos. Las pruebas que dependan de base de datos (pedidos, cancelación, concurrencia, esquema) corren en staging; en producción no se crean pedidos. No uses la tienda QA de producción para flujos destructivos.
4) Aislamiento multi-tenant: prueba que un dueño no ve ni modifica datos de otra tienda.
5) axe en landing, directorio, tienda, autenticación y panel (falla ante violaciones graves o críticas) y regresión visual a 390, 768 y 1440 px.
6) Revisa también lint, typecheck, build y componentes sin uso (solo con evidencia).
7) Configura Lighthouse CI con los umbrales de H5 y deja el workflow listo para CI (< 5 minutos).
8) Genera docs/informe-final.md comparando docs/baseline.md con los resultados actuales y listando lo pendiente.
```

## 5. Hitos

Esfuerzo orientativo: S = menos de un día; M = 1–3 días; L = más de 3 días, más revisión. Los criterios son de aceptación, no autorización para cambiar producción.

| Hito | Foco                              | Esfuerzo | Estado                                                                                              | Depende de     | Rama propuesta                       |
| ---- | --------------------------------- | -------- | --------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------ |
| H0   | Línea base y decisiones           | S        | Completado (PR #4)                                                                                  | —              | `docs/baseline-decisions`            |
| H0.5 | Identidad de marca                | M        | En progreso: tokens e interfaz aplicados; cierre pendiente (sección 4); activos de logo por decidir | H0             | `feat/shopeeclick-branding`          |
| H1   | Higiene de datos y confianza      | S        | Pendiente                                                                                           | H0             | `feat/public-data-hygiene`           |
| H2   | Estructura y copy de landing      | M        | Pendiente                                                                                           | H0, H1         | `feat/landing-content`               |
| H3   | Conversión, acceso y onboarding   | M        | Pendiente                                                                                           | H2             | `feat/conversion-onboarding`         |
| H4   | UI, sistema de diseño y móvil     | L        | Pendiente                                                                                           | H0.5, H2       | `feat/responsive-design-system`      |
| H5   | Accesibilidad, SEO y rendimiento  | M        | Pendiente                                                                                           | H4             | `feat/accessibility-seo-performance` |
| H6a  | Compartir y analítica de producto | S/M      | Pendiente                                                                                           | H3             | `feat/store-sharing-analytics`       |
| H6b  | Catálogo, pedidos y seguridad     | M        | Pendiente (análisis de brechas primero)                                                             | H3, staging    | `feat/catalog-orders-safety`         |
| H6c  | Marca propia, pagos e importación | L        | Pendiente; sujeto a decisiones                                                                      | H0, H3         | `feat/tenant-branding-payments`      |
| H7   | Pruebas automatizadas y cierre    | M        | Pendiente                                                                                           | H0–H6, staging | `test/e2e-acceptance-quality`        |

### H0. Línea base y decisiones

**Objetivo:** medir el estado actual y despejar decisiones que bloquean copy, precios, pagos y dominio.

**Trabajo**

- Registrar Lighthouse de escritorio y móvil; LCP, CLS, TBT, peso de página y errores de consola.
- Guardar capturas comparables a 390, 768 y 1440 px.
- Crear `docs/baseline.md` y `docs/decisiones.md`, marcando cada decisión como resuelta o pendiente con responsable.
- Incluir en las decisiones el dominio canónico y distinguir pagos del comprador al vendedor de cualquier cobro de Shopeeclik.

**Aceptación:** resultados reproducibles y preguntas pendientes explícitas; no se cambia código de producto en este hito.

**Entorno:** staging separado sigue pospuesto por decisión del usuario. Definir aquí su alcance mínimo y cuándo crearlo. Debe estar disponible antes de pruebas de esquema, concurrencia o pedidos no triviales.

### H0.5. Identidad de marca — dirección B: "Crece contigo"

**Objetivo:** construir la interfaz sobre una marca coherente y no sobre los estilos por defecto.

**Fuente de verdad actual:** [guía de marca](<./Shopeeclik guía de marca, dirección B (Crece contigo).md>) en `feat/shopeeclick-branding`. No crear una segunda guía divergente. Si se normaliza su nombre o ubicación (recomendado: `docs/brand.md`), conservar una única fuente de verdad y actualizar los enlaces.

**Alcance acordado:** aplicar la paleta, tipografía y componentes compartidos. El logo, favicon, apple-touch-icon e imagen Open Graph quedan pospuestos hasta validar legalmente el nombre y aprobar el diseño (ver discrepancia en la sección 2).

**Trabajo**

- Aplicar los tokens de color, tipografía, radios, sombras y espaciado al sistema de estilos existente.
- Cargar Plus Jakarta Sans y JetBrains Mono conforme a la guía y a las políticas de privacidad del proyecto.
- Alinear landing, autenticación, navegación y paneles sin sustituir la marca propia de cada tienda.
- Añadir a las instrucciones del repositorio una referencia a la guía para los cambios futuros de interfaz.
- Validar contraste AA; conservar la identidad configurable de cada tienda.
- Cierre: un solo botón primario por vista (header), enlace de texto en el footer, limpieza del `<head>` de iconos si los activos se conservan.

**Aceptación:** los tokens son la fuente visual compartida; los componentes usan la paleta y tipografía acordadas; no se cambia la identidad de los tenants; un solo botón primario por vista; contraste AA sin errores. Los activos definitivos de marca requieren una validación posterior.

### H1. Higiene de datos y confianza

**Objetivo:** que la web pública no muestre tiendas, métricas ni contenido de prueba como si fueran clientes reales.

**Trabajo**

- Excluir las tiendas de prueba del directorio, la landing, el footer y los contadores, reutilizando primero los mecanismos actuales de designación demo. Si se necesita un nuevo campo, coordinarlo con Lovable y revisar RLS; no añadir migraciones directamente.
- Conservar la vitrina demo oficial, claramente identificada y enlazada; nunca reseedearla ni sobrescribir su catálogo o branding.
- Unificar "Shopeeclik" en los textos visibles y centralizar el dominio base después de resolver H0, reutilizando la lógica existente de origen público.
- No mostrar cifras bajas o ambiguas ni testimonios inventados.

**Aceptación:** los tenants de QA no aparecen en superficies públicas de descubrimiento ni en cifras comerciales; la demo oficial sigue funcionando; las URLs salen de una configuración compartida.

### H2. Estructura y copy de la landing

**Objetivo:** enfocar la landing en quien vende y responder objeciones antes del registro.

**Trabajo**

- Orden propuesto: Hero → Cómo funciona → Beneficios → Casos reales aprobados → Precios → FAQ → CTA final.
- Mover directorio y vitrinas a `/directorio`; no usar tiendas de prueba como casos.
- Explicar con precisión inventario, variantes, link de tienda, pedidos por WhatsApp y pago directo al vendedor, según funciones verificadas.
- Crear precios y FAQ solo después de resolver las decisiones de H0; dejar TODO visible en desarrollo si faltan datos.
- Recortar copy repetido y reducir la altura móvil de referencia de ~8.800 px a menos de 5.000 px sin ocultar información necesaria.

**Aceptación:** cada sección tiene un objetivo claro, el contenido es veraz y no contiene cifras, precios, testimonios ni promesas sin verificar.

### H3. Conversión, acceso y onboarding

**Objetivo:** un camino claro desde "Crear mi tienda" hasta una tienda configurada, sin confundir al dueño con el comprador.

**Trabajo**

- Un CTA primario en el header; "Ingresar" como enlace secundario.
- Aclarar que el enlace de acceso abre el login y no concede permisos. Resolver la duplicación del enlace global y el enlace por tienda; toda autorización sigue ligada a `store_memberships` y las comprobaciones actuales.
- Diseñar onboarding por pasos para nombre, WhatsApp, rubro y logo opcional, con vista previa del enlace. No cambiar el modelo de provisión de tenants sin decisión explícita.
- Mostrar en registro un checklist de contraseña en tiempo real que refleje la política real de Supabase Auth; comprobar esa política antes de definir requisitos.
- Dar feedback claro en español para los requisitos incumplidos sin exponer errores internos ni revelar si existe una cuenta.
- Mantener `/auth` y `/admin` funcionando para usuarios actuales; instrumentar los CTA solo con analítica aprobada y sin datos personales innecesarios.

**Aceptación:** el usuario entiende a dónde lo lleva cada enlace; el onboarding conserva los datos y termina en un destino válido; los mensajes explican el siguiente paso.

### H4. UI, sistema de diseño y móvil

**Objetivo:** interfaz coherente, legible y cómoda en pantallas pequeñas.

**Trabajo**

- Reutilizar los tokens de H0.5 en lugar de definir una paleta paralela.
- Objetivos táctiles de al menos 44 × 44 px, buscador visible y de ancho suficiente, texto auxiliar legible y navegación móvil consistente.
- Revisar tarjetas de producto: proporción de imagen, `object-fit`, títulos de dos líneas, placeholder y skeleton.
- Investigar la imagen en blanco durante scroll rápido y evitar saltos de layout.
- Evaluar carruseles horizontales con scroll-snap solo si mejoran realmente el uso frente a listas; no aplicarlos indiscriminadamente.
- Añadir demo interactiva del hero solo si no degrada rendimiento ni accesibilidad.

**Aceptación:** vistas verificadas a 390, 768 y 1440 px; sin desbordamiento horizontal; controles táctiles >=44 px; imágenes y estados de carga fiables.

### H5. Accesibilidad, SEO y rendimiento

**Objetivo:** facilitar el uso, la búsqueda y el compartir sin degradar tiempos de carga.

**Trabajo**

- Quitar restricciones que impidan el zoom; revisar foco visible, teclado, nombres accesibles, jerarquía de encabezados y `prefers-reduced-motion`.
- Añadir Open Graph/Twitter Cards, `og:image` 1200×630 y metadatos dinámicos por tienda; configurar canonical, sitemap, robots y datos estructurados cuando proceda.
- Optimizar imágenes con dimensiones explícitas, formatos modernos y carga diferida bajo el pliegue.
- Añadir Términos, Privacidad y contacto únicamente con contenido aprobado; usar TODO, no inventar texto legal.
- Ejecutar axe y Lighthouse y comparar con H0.

**Aceptación:** cero violaciones graves/críticas de axe en flujos acordados; Lighthouse móvil >=90 en Accesibilidad, SEO y Best Practices, >=85 en Performance; CLS <0,1. Documentar excepciones justificadas.

### H6a. Compartir y analítica de producto

**Objetivo:** facilitar que cada tienda comparta su enlace y entender el rendimiento de forma privada.

**Trabajo pendiente**

- QR descargable, copiar enlace y compartir con Web Share API más fallback.
- "Hecho con Shopeeclik" discreto y configurable según una decisión de plan futuro.
- Añadir, si se aprueba, clics a WhatsApp y vistas de producto a la analítica existente; sin identificar compradores ni cruzar tiendas.
- Ampliar `/admin` con métricas útiles solo después de definir eventos, retención y significado de cada cifra.

**Reutilizar:** el contador de visitas por tienda ya existe; no duplicarlo.

### H6b. Catálogo, pedidos y seguridad

**Objetivo:** completar capacidades faltantes y proteger inventario y pedidos.

**Trabajo pendiente, confirmar gaps antes de implementar**

- Opciones y extras, disponibilidad/horarios, entrega por zonas y guía de tallas.
- Cupones/descuentos y estados de agotado, si siguen siendo necesidades prioritarias.
- Definir vencimiento/liberación de reservas y límites contra abuso; probar concurrencia con staging.
- Probar cancelación y liberación de stock en staging; en producción, solo con datos sintéticos y autorización expresa.

**Reutilizar:** variantes y combinaciones masivas, historial de precio, RPC de creación de pedidos y RPC de estados ya existen. No reescribirlos como parte del plan.

### H6c. Marca propia, pagos e importación

**Objetivo:** ampliar personalización e integraciones después de cerrar decisiones de negocio.

**Trabajo sujeto a H0**

- Tema por tienda y dominio personalizado o subdominio, preservando aislamiento y almacenamiento privado de imágenes.
- Datos de pago del vendedor en el flujo de pedido o integraciones locales, solo tras definir país, moneda, responsable y alcance; no asumir que Shopeeclik procesa pagos.
- Onboarding asistido por IA e importación desde planilla o redes: dejar como exploratorio hasta revisar privacidad, coste, riesgos y demanda.

### H7. Pruebas automatizadas y cierre

**Objetivo:** verificar criterios de aceptación y prevenir regresiones antes de integrar cada hito.

**Trabajo**

- Playwright TypeScript para escritorio y móvil: navegación, CTA, FAQ, directorio, onboarding y flujos de administración.
- axe en landing, directorio, tienda, autenticación y panel; regresión visual a 390, 768 y 1440 px.
- Verificar aislamiento multi-tenant, acceso como dueño, pedidos y cancelación sin abrir ni enviar WhatsApp.
- Revisar rendimiento, componentes sin uso con evidencia, lint, typecheck y build.
- Ejecutar los flujos que dependan de base de datos en staging.
- Generar informe final comparando resultados con `docs/baseline.md`.

**Aceptación:** suite en CI <5 minutos; umbrales Lighthouse de H5; criterios de cada hito comprobados y pendientes listados.

## 6. Orden de ejecución

1. H0: línea base y decisiones, incluyendo cuándo crear staging.
2. H0.5: implementar la guía de marca en su rama actual y cerrar los pendientes de la sección 4; no abrir PR hasta revisar el alcance y resolver la discrepancia de activos.
3. H1: separar QA/demo de contenido y métricas públicas; alinear dominio y documentación.
4. H2 y H3: rehacer contenido y camino de conversión/acceso.
5. H4 y H5: cerrar diseño móvil, accesibilidad, SEO y rendimiento.
6. H6a–H6c: priorizar por valor y decisiones de negocio; no duplicar capacidades existentes.
7. H7: automatización y cierre; staging obligatorio para flujos de esquema, concurrencia o pedidos.

Cada hito se revisa por separado. Tras aprobación y merge a `main`, crear la siguiente rama desde el `main` actualizado. No hacer force-push, rebase, amend ni squash de historial publicado.
