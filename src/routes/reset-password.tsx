import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/reset-password')({ head: () => pageMeta('Cambiar contraseña', 'Recupera el acceso a tu cuenta y tus tiendas.'), component: Reset });
function Reset() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const hashParams = new URLSearchParams(hash);
    const searchParams = new URLSearchParams(window.location.search);
    const hashRecovery = hashParams.get('type') === 'recovery' || searchParams.get('type') === 'recovery';
    if (hashRecovery) sessionStorage.setItem('password-recovery', 'active');

    const code = searchParams.get('code');
    if (code) {
      void supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
        if (!error && data.user) {
          sessionStorage.setItem('password-recovery', 'active');
          setRecovery(true);
        }
      });
    }

    void supabase.auth.getUser().then(({ data }) => {
      setRecovery(Boolean(data.user) && (hashRecovery || sessionStorage.getItem('password-recovery') === 'active'));
    });
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        throw new Error('La sesión de recuperación no se detectó o expiró. Por favor solicita un enlace nuevo.');
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      sessionStorage.removeItem('password-recovery');
      setMessage('¡Contraseña actualizada con éxito! Ya puedes iniciar sesión.');
      setRecovery(false);
    } catch (err: unknown) {
      console.error('[reset-password error]:', err);
      setMessage(err instanceof Error ? err.message : 'No se pudo cambiar la contraseña. Solicita un enlace nuevo.');
    } finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-md px-6 py-20"><h1 className="font-display text-3xl">Cambiar contraseña</h1>
    {recovery ? <form onSubmit={submit} className="mt-8 space-y-4"><label className="block space-y-2"><span>Nueva contraseña</span><Input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" className="text-base" /></label><Button disabled={busy}>Guardar contraseña</Button></form> : <p className="mt-6">Abre el enlace de recuperación que recibiste por correo.</p>}
    <p role="status" className="mt-4">{message}</p><Button asChild variant="link"><Link to="/auth">Iniciar sesión</Link></Button>
  </main>;
}