# Shopeeclik: plan consolidado de mejoras por hitos

Fecha de consolidación: 2026-12-05. Este documento combina el plan de mejoras de la landing compartido por Dwight con los hitos ya acordados para el proyecto. El archivo original de Descargas se conserva sin cambios.

## 1. Estado actual

### Completado

- **Flujo de ramas Lovable:** documentado en `README.md`; el PR #3 se integró en `main`. Se mantiene el acuerdo de revisión mediante PR porque el repositorio privado no permite protección de ramas.
- **Tienda y cuenta QA:** tienda `Shopeeclick QA` creada en el backend actual de producción; el usuario confirmó que pudo acceder con una cuenta distinta de la maestra. No se han creado pedidos ni enviado mensajes de WhatsApp.
- **Publicación pública desactualizada:** se resolvió al publicar la versión actual. El dominio canónico `https://shopeeclik.lovable.app` está confirmado; la referencia antigua del README se actualizará en H1.
- **H0 — línea base y decisiones:** completado y mergeado mediante el PR #4. La evidencia está en [`docs/baseline.md`](./baseline.md) y las decisiones en [`docs/decisiones.md`](./decisiones.md).
- **Guía de marca inicial:** disponible en la rama `feat/shopeeclick-branding`, commit `dfe2bdb`, sin PR ni merge a `main`: [guía de marca](<./Shopeeclik guía de marca, dirección B (Crece contigo).md>).

### Capacidades existentes que el plan debe reutilizar

- Los pedidos se crean mediante RPC; las transiciones de estado administran reservas y ventas.
- Variantes, opciones normalizadas y entrada masiva de combinaciones ya existen en el catálogo.
- La analítica de visitas está implementada con contadores por tienda y lectura autenticada con alcance de tienda.
- Los datos de productos, opciones y atributos pertenecen a cada tienda; no se deben mezclar datos entre tenants.
- La auditoría fuente verificó un solo `h1`, meta description y texto `alt` en las imágenes; volver a comprobarlo contra la línea base actual antes de abrir trabajo correctivo.

Antes de programar H6, comprobar cada función en el código para no duplicar capacidades que ya están implementadas.

### Restricciones de trabajo

- Una rama por hito, creada desde el `main` actualizado; revisión humana y PR antes de integrar.
- No publicar desde una rama de trabajo sin revisión. Cambiar la rama activa de Lovable solo tras sincronizar los cambios pendientes.
- No editar directamente migraciones de `supabase/migrations/` ni `drizzle/`; si un hito necesita cambios de esquema, pedirlos a Lovable y revisar las políticas resultantes.
- La tienda QA está en producción y su escaparate puede ser público. No probar cambios de esquema, concurrencia ni flujos destructivos allí.
- No crear pedidos ni enviar mensajes reales de WhatsApp sin autorización específica. Las pruebas deben usar datos sintéticos y cancelar los pedidos de prueba.
- No inventar precios, métricas, testimonios, promesas ni textos legales. Dejar decisiones pendientes claramente identificadas.

## 2. Decisiones abiertas

Resolver en H0 o conservar como pendientes con responsable:

| Decisión | Estado |
| --- | --- |
| Modelo de precios y qué significa exactamente “sin comisión” | Pendiente |
| Dominio canónico | Resuelto: `https://shopeeclik.lovable.app`; ver [`docs/decisiones.md`](./decisiones.md) |
| País y moneda objetivo; el plan original propone CLP, pero debe confirmarse | Pendiente |
| Métodos de pago que se ofrecerán y cuáles ocurren fuera de Shopeeclik | Pendiente |
| Términos, privacidad, contacto y redes oficiales | Pendiente |
| Alcance de soporte y mensajes comerciales | Pendiente |
| Confirmación legal del nombre Shopeeclik y del logo antes de invertir en la marca final | Pendiente |

El dominio canónico ya está confirmado, pero el `README.md` todavía enumera `codigo56.lovable.app`; actualizar la referencia en H1.

## 3. Hitos

Esfuerzo orientativo: S = menos de un día; M = 1–3 días; L = más de 3 días, más revisión. Los criterios son de aceptación, no autorización para cambiar producción.

| Hito | Foco | Esfuerzo | Estado | Depende de | Rama propuesta |
| --- | --- | --- | --- | --- | --- |
| H0 | Línea base y decisiones | S | Completado (PR #4) | — | `docs/baseline-decisions` |
| H0.5 | Identidad de marca | M | En progreso: tokens e interfaz; activos de logo pospuestos | H0 | `feat/shopeeclick-branding` |
| H1 | Higiene de datos y confianza | S | Pendiente | H0 | `feat/public-data-hygiene` |
| H2 | Estructura y copy de landing | M | Pendiente | H0, H1 | `feat/landing-content` |
| H3 | Conversión, acceso y onboarding | M | Pendiente | H2 | `feat/conversion-onboarding` |
| H4 | UI, sistema de diseño y móvil | L | Pendiente | H0.5, H2 | `feat/responsive-design-system` |
| H5 | Accesibilidad, SEO y rendimiento | M | Pendiente | H4 | `feat/accessibility-seo-performance` |
| H6a | Compartir y analítica de producto | S/M | Pendiente | H3 | `feat/store-sharing-analytics` |
| H6b | Catálogo, pedidos y seguridad | M | Pendiente | H3, staging | `feat/catalog-orders-safety` |
| H6c | Marca propia, pagos e importación | L | Pendiente; sujeto a decisiones | H0, H3 | `feat/tenant-branding-payments` |
| H7 | Pruebas automatizadas y cierre | M | Pendiente | H0–H6, staging | `test/e2e-acceptance-quality` |

### H0. Línea base y decisiones

**Objetivo:** medir el estado actual y despejar decisiones que bloquean copy, precios, pagos y dominio.

**Trabajo**

- Registrar Lighthouse de escritorio y móvil; LCP, CLS, TBT, peso de página y errores de consola.
- Guardar capturas comparables a 390, 768 y 1440 px.
- Crear `docs/baseline.md` y `docs/decisiones.md`, marcando cada decisión como resuelta o pendiente con responsable.
- Incluir en las decisiones el dominio canónico y distinguir pagos del comprador al vendedor de cualquier cobro de Shopeeclik.

**Aceptación:** resultados reproducibles y preguntas pendientes explícitas; no se cambia código de producto en este hito.

**Entorno:** staging separado sigue pospuesto por decisión del usuario. Definir aquí su alcance mínimo y cuándo crearlo. Debe estar disponible antes de pruebas de esquema, concurrencia o pedidos no triviales.

### H0.5. Identidad de marca — dirección B: “Crece contigo”

**Objetivo:** construir la interfaz sobre una marca coherente y no sobre los estilos por defecto.

**Fuente de verdad actual:** [guía de marca](<./Shopeeclik guía de marca, dirección B (Crece contigo).md>) en `feat/shopeeclick-branding`. No crear una segunda guía divergente. Si se normaliza su nombre o ubicación, conservar una única fuente de verdad y actualizar los enlaces.

**Alcance acordado:** aplicar la paleta, tipografía y componentes compartidos. El logo, favicon, apple-touch-icon e imagen Open Graph quedan pospuestos hasta validar legalmente el nombre y aprobar el diseño.

**Trabajo**

- Aplicar los tokens de color, tipografía, radios, sombras y espaciado al sistema de estilos existente.
- Cargar Plus Jakarta Sans y JetBrains Mono conforme a la guía y a las políticas de privacidad del proyecto.
- Alinear landing, autenticación, navegación y paneles sin sustituir la marca propia de cada tienda.
- Añadir a las instrucciones del repositorio una referencia a la guía para los cambios futuros de interfaz.
- Validar contraste AA; conservar la identidad configurable de cada tienda.

**Aceptación:** los tokens son la fuente visual compartida; los componentes usan la paleta y tipografía acordadas; no se cambia la identidad de los tenants. Los activos definitivos de marca requieren una validación posterior.

### H1. Higiene de datos y confianza

**Objetivo:** que la web pública no muestre tiendas, métricas ni contenido de prueba como si fueran clientes reales.

**Trabajo**

- Excluir `Shopeeclick QA` y cualquier otro tenant de prueba del directorio, landing, métricas públicas y casos comerciales, sin borrar datos.
- Conservar la vitrina demo oficial, claramente identificada y enlazada; nunca reseedearla ni sobrescribir su catálogo o branding.
- Reutilizar primero los mecanismos actuales de designación demo. Si se necesita un nuevo campo, coordinarlo con Lovable y revisar RLS; no añadir migraciones directamente.
- Unificar “Shopeeclik” en los textos visibles y centralizar el dominio base después de resolver H0.
- Corregir el dominio publicado y los enlaces de documentación para que apunten al mismo destino canónico.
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

**Objetivo:** un camino claro desde “Crear mi tienda” hasta una tienda configurada, sin confundir al dueño con el comprador.

**Trabajo**

- Un CTA primario en el header; “Ingresar” como enlace secundario.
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
- “Hecho con Shopeeclik” discreto y configurable según una decisión de plan futuro.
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

## 4. Orden de ejecución

1. H0: línea base y decisiones, incluyendo cuándo crear staging.
2. H0.5: implementar la guía de marca en su rama actual; no abrir PR hasta revisar el alcance.
3. H1: separar QA/demo de contenido y métricas públicas; alinear dominio y documentación.
4. H2 y H3: rehacer contenido y camino de conversión/acceso.
5. H4 y H5: cerrar diseño móvil, accesibilidad, SEO y rendimiento.
6. H6a–H6c: priorizar por valor y decisiones de negocio; no duplicar capacidades existentes.
7. H7: automatización y cierre; staging obligatorio para flujos de esquema, concurrencia o pedidos.

Cada hito se revisa por separado. Tras aprobación y merge a `main`, crear la siguiente rama desde el `main` actualizado. No hacer force-push, rebase, amend ni squash de historial publicado.
