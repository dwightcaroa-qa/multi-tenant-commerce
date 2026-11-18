/** Translate expected provisioning failures without exposing database details. */
export function masterActionError(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    const code = 'code' in error ? error.code : undefined;
    const message = 'message' in error && typeof error.message === 'string' ? error.message : '';
    if (code === '23505') return 'Esta dirección de tienda ya está registrada. Elige otra dirección.';
    if (code === '42501' || message === 'Acceso restringido') return 'Tu cuenta no tiene permiso para registrar tiendas. Ingresa con tu cuenta maestra.';
    if (code === 'PGRST301' || code === 'PGRST302' || /JWT|Unauthorized|session.*expired/i.test(message)) return 'Tu sesión venció. Cierra sesión y vuelve a ingresar con tu cuenta maestra.';
    if (message === 'Datos de tienda inválidos') return 'Revisa el nombre, la dirección, el correo y el WhatsApp con código de país (8 a 15 dígitos).';
    if (message === 'Tipo de tienda inválido') return 'Selecciona un tipo de tienda válido.';
    if (/Failed to fetch|NetworkError|fetch failed/i.test(message)) return 'No se pudo conectar. Revisa tu conexión e inténtalo nuevamente.';
    if (error instanceof Error && message) return message;
  }
  return 'No se pudo completar la solicitud. Inténtalo nuevamente.';
}