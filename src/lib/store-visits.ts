export const VISIT_WINDOW_MS = 30 * 60 * 1000;

export function visitStorageKey(storeId: string) {
  return `shopeeclik:visit:${storeId}`;
}

export function activeVisit(raw: string | null, now: number): string | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || !('token' in value) || !('startedAt' in value)) return null;
    if (typeof value.token !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.token)) return null;
    if (typeof value.startedAt !== 'number' || value.startedAt > now || now - value.startedAt >= VISIT_WINDOW_MS) return null;
    return value.token;
  } catch { return null; }
}