import { act, render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { IdentityProvider } from '@/components/store/IdentityProvider';

const auth = vi.hoisted(() => ({
  listener: null as ((event: string, session: null) => void) | null,
}));
vi.mock('@tanstack/react-router', () => ({ useRouter: () => ({ invalidate: vi.fn(), navigate: vi.fn() }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { auth: {
    getUser: async () => ({ data: { user: null } }),
    onAuthStateChange: (listener: (event: string, session: null) => void) => {
      auth.listener = listener;
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    },
  } },
}));

describe('Private visit cache', () => {
  it('removes the previous administrator’s visit counts when signing out', async () => {
    const cache = new QueryClient();
    cache.setQueryData(['store-visits'], [{ store_id: 'keishop', total: 45 }]);
    await act(async () => {
      render(<QueryClientProvider client={cache}><IdentityProvider><span /></IdentityProvider></QueryClientProvider>);
    });
    expect(cache.getQueryData(['store-visits'])).toEqual([{ store_id: 'keishop', total: 45 }]);
    act(() => auth.listener?.('SIGNED_OUT', null));
    expect(cache.getQueryData(['store-visits'])).toBeUndefined();
  });
});