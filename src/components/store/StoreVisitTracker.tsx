import { useEffect } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { activeVisit, visitStorageKey } from '@/lib/store-visits';
import { recordStoreVisit } from '@/lib/store-visits.functions';

export function StoreVisitTracker({ storeId, slug }: { storeId: string; slug: string }) {
  const record = useServerFn(recordStoreVisit);
  useEffect(() => {
    const now = Date.now();
    const key = visitStorageKey(storeId);
    let raw: string | null = null;
    try { raw = localStorage.getItem(key); } catch { /* Storage can be disabled. */ }
    const existing = activeVisit(raw, now);
    const token = existing ?? crypto.randomUUID();
    if (!existing) {
      try { localStorage.setItem(key, JSON.stringify({ token, startedAt: now })); } catch { /* Recording still works without storage. */ }
    }
    // The database deduplicates retries and concurrent mounts with the same token.
    void record({ data: { slug, token } }).catch(() => {
      // Analytics must never block shopping; retry the same token on the next page.
    });
  }, [storeId, slug, record]);
  return null;
}