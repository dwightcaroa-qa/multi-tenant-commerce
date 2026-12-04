import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';

const IdentityContext = createContext<User | null>(null);
export const useIdentity = () => useContext(IdentityContext);

export function IdentityProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') {
        sessionStorage.setItem('password-recovery', 'active');
        void router.navigate({ to: '/reset-password', replace: true });
        return;
      }
      if (!['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)) return;
      queryClient.removeQueries({ queryKey: ['account'] });
      queryClient.removeQueries({ queryKey: ['admin-store'] });
      queryClient.removeQueries({ queryKey: ['master-stores'] });
      queryClient.removeQueries({ queryKey: ['store-visits'] });
      void router.invalidate();
      if (event !== 'SIGNED_OUT') void queryClient.invalidateQueries();
    });
    void supabase.auth.getUser().then(({ data }) => setUser(data.user));
    return () => listener.subscription.unsubscribe();
  }, [router, queryClient]);
  return <IdentityContext.Provider value={user}>{children}</IdentityContext.Provider>;
}