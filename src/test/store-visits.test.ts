import { describe, expect, it } from 'vitest';
import { activeVisit, visitStorageKey, VISIT_WINDOW_MS } from '@/lib/store-visits';

const token = '12345678-1234-4234-8234-123456789abc';
describe('Store visit sessions', () => {
  it('keeps each store in an independent session', () => {
    expect(visitStorageKey('keishop')).not.toBe(visitStorageKey('segundo-paso'));
  });
  it('reuses the visit for reloads and product views within 30 minutes', () => {
    expect(activeVisit(JSON.stringify({ token, startedAt: 1000 }), 1000 + VISIT_WINDOW_MS - 1)).toBe(token);
  });
  it('starts a new visit at 30 minutes', () => {
    expect(activeVisit(JSON.stringify({ token, startedAt: 1000 }), 1000 + 30 * 60 * 1000)).toBeNull();
  });
  it('rejects invalid and future session records', () => {
    expect(activeVisit('broken', 1000)).toBeNull();
    expect(activeVisit(JSON.stringify({ token: 'invalid', startedAt: 0 }), 1000)).toBeNull();
    expect(activeVisit(JSON.stringify({ token, startedAt: 2000 }), 1000)).toBeNull();
  });
});