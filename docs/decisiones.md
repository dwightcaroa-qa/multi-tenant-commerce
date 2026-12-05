# Decisiones del producto — H0

Las decisiones marcadas como pendientes no deben convertirse en copy, precios ni cambios de producto hasta que las confirme el responsable indicado.

| Tema | Estado | Decisión o pregunta | Responsable |
| --- | --- | --- | --- |
| Dominio público canónico | Resuelto | Usar `https://shopeeclik.lovable.app` como sitio principal y origen de enlaces públicos. El usuario confirmó este dominio. | Usuario / negocio |
| README y enlaces públicos | Pendiente | Actualizar la referencia antigua `https://codigo56.lovable.app` en el README y comprobar los enlaces compartidos bajo el dominio canónico. | Mantenedor del repositorio |
| Precios y comisiones | Pendiente | Definir el modelo de precios y el significado exacto de “sin comisiones”; confirmar si existen límites, cargos o condiciones. La frase “Sin comisiones por venta • 100% tuyo” está publicada, pero no se toma como decisión comercial validada. | Usuario / negocio |
| País y moneda | Pendiente | Confirmar mercado objetivo y moneda. CLP aparece como propuesta en el plan original, no como decisión aprobada. | Usuario / negocio |
| Pagos | Pendiente | Separar claramente los pagos del comprador al vendedor de cualquier cobro de Shopeeclik; definir métodos y responsabilidades antes de escribir promesas de pago. | Usuario / negocio |
| Legal y privacidad | Pendiente | Confirmar textos de términos y privacidad, datos de contacto y redes oficiales antes de publicarlos o modificarlos. | Usuario / negocio; asesoría legal si corresponde |
| Soporte | Pendiente | Acordar alcance, horario y responsable del canal de asesoría anunciado en la landing. | Usuario / negocio |
| Nombre y logo | Pendiente | Confirmar disponibilidad legal del nombre Shopeeclik y aprobación del logo antes de cerrar la identidad de marca. | Usuario / negocio |
| Entorno de staging | Pospuesto | Mantenerlo pospuesto por ahora. Definir un entorno aislado con backend, cuentas y datos sintéticos antes de probar cambios de esquema, concurrencia o flujos de pedidos no triviales. No usar la tienda QA de producción para esas pruebas. | Usuario / mantenedor |
| Tienda QA en producción | Precaución | La tienda sintética Shopeeclick QA existe en el backend de producción. Confirmar su visibilidad pública y excluirla de métricas o prueba social si no representa una tienda real. No cargar productos ni crear pedidos como parte de H0. | Usuario / negocio |
| Tienda demo oficial | Resuelto | Mantener la tienda existente con slug `segundo-paso` como demo oficial; cualquier cambio de presentación debe conservar su catálogo e identidad y no volver a sembrarla. | Mantenedor del repositorio |

## Reglas hasta resolver los pendientes

- No inventar precios, moneda, testimonios, resultados, condiciones de pago ni textos legales.
- No crear pedidos ni enviar mensajes reales de WhatsApp sin autorización específica.
- Mantener la tienda QA y la demo claramente diferenciadas; el sufijo “(prueba)” observado en la tarjeta pública de “Segundo Paso” debe confirmarse antes de cambiarlo.
- Las decisiones de base de datos se gestionan mediante Lovable; no editar migraciones directamente.
