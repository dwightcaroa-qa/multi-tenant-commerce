import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import '@lovable.dev/cloud-auth-js/styles.css';
import { useIdentity } from '@/components/store/IdentityProvider';
import { pageMeta } from '@/lib/page-meta';
import { publicStorefrontOrigin } from '@/lib/store-address';

const POST_AUTH_KEY = 'post-auth-redirect';
const authSearchSchema = z.object({ redirect: z.enum(['/admin', '/perfil']).optional() });

export const Route = createFileRoute('/auth')({
  validateSearch: authSearchSchema,
  head: () => pageMeta('Tu cuenta', 'Accede a tu perfil y a las tiendas asignadas.'),
  component: Auth,
});

function Auth() {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const { redirect } = Route.useSearch();
  const user = useIdentity();
  const navigate = useNavigate();
  const consumeTarget = (): '/admin' | '/perfil' => {
    const saved = sessionStorage.getItem(POST_AUTH_KEY);
    if (saved === '/admin' || saved === '/perfil') {
      sessionStorage.removeItem(POST_AUTH_KEY);
      return saved;
    }
    return redirect ?? '/perfil';
  };
  useEffect(() => {
    if (user) void navigate({ to: consumeTarget(), replace: true });
  }, [user, navigate, redirect]);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const publicOrigin = publicStorefrontOrigin(window.location.origin);
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${publicOrigin}/reset-password` });
        if (error) throw error;
        setMessage('Si existe una cuenta con ese correo, recibirás un enlace para cambiar tu contraseña.');
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${publicOrigin}/auth?redirect=/admin`, data: { display_name: name } } });
        if (error) throw error;
        setMessage('Revisa tu correo y confirma tu cuenta antes de iniciar sesión.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: consumeTarget(), replace: true });
      }
    } catch { setMessage(mode === 'login' ? 'Revisa tu correo y contraseña. Si creaste tu cuenta con Google o Lovable, usa ese botón o «Olvidé mi contraseña» para crear una clave.' : 'No pudimos completar la solicitud. Inténtalo nuevamente.'); }
    finally { setBusy(false); }
  }
  async function social(provider: 'google' | 'lovable') {
    setBusy(true); setMessage('');
    try {
      if (redirect) sessionStorage.setItem(POST_AUTH_KEY, redirect);
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: consumeTarget(), replace: true });
    } catch { setMessage('No pudimos iniciar sesión. Inténtalo nuevamente.'); }
    finally { setBusy(false); }
  }
  return <main className="flex min-h-screen items-center justify-center bg-brand-surface-low px-4 py-12">
    <section aria-labelledby="auth-heading" className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg sm:p-8">
      <Link to="/" className="font-brand text-xl font-extrabold tracking-tight text-brand-indigo">Shopeeclik</Link>
      <h1 id="auth-heading" className="mt-8 font-brand text-3xl font-bold tracking-tight text-foreground">{mode === 'signup' ? 'Crear cuenta' : mode === 'forgot' ? 'Recuperar contraseña' : 'Iniciar sesión'}</h1>
      {redirect === '/admin' && <p className="mt-2 text-sm leading-6 text-muted-foreground">Ingresa o crea tu cuenta con el correo asignado a tu tienda para administrarla.</p>}
      <form onSubmit={submit} className="mt-6 space-y-5">
        {mode === 'signup' && <label className="block space-y-2"><span>Nombre</span><Input value={name} onChange={e => setName(e.target.value)} required autoComplete="name" /></label>}
        <label className="block space-y-2"><span>Correo electrónico</span><Input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /></label>
        {mode !== 'forgot' && <label className="block space-y-2"><span>Contraseña</span><Input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></label>}
        <Button className="w-full" disabled={busy}>{busy ? 'Un momento…' : mode === 'signup' ? 'Crear cuenta' : mode === 'forgot' ? 'Enviar enlace' : 'Entrar'}</Button>
      </form>
      {message && <p role="status" className="mt-5 text-sm leading-6 text-muted-foreground">{message}</p>}
      {mode !== 'forgot' && <div className="mt-6 space-y-3">
        <Button variant="outline" className="w-full" disabled={busy} onClick={() => social('google')}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.960H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
          Continuar con Google
        </Button>
        <Button variant="outline" className="lovable-auth-button w-full" disabled={busy} onClick={() => social('lovable')}>Continue with Lovable</Button>
      </div>}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button variant="link" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setMessage(''); }}>{mode === 'signup' ? 'Ya tengo cuenta' : 'Crear cuenta'}</Button>
        <Button variant="link" onClick={() => { setMode(mode === 'forgot' ? 'login' : 'forgot'); setMessage(''); }}>{mode === 'forgot' ? 'Volver a iniciar sesión' : 'Olvidé mi contraseña'}</Button>
      </div>
    </section>
  </main>;
}
