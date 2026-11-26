import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useIdentity } from '@/components/store/IdentityProvider';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/auth')({ head: () => pageMeta('Acceso de administradores', 'Inicia sesión para administrar tu tienda.'), component: Auth });

function Auth() {
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const user = useIdentity();
  const navigate = useNavigate();
  useEffect(() => { if (user) void navigate({ to: '/perfil', replace: true }); }, [user, navigate]);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setMessage('Si existe una cuenta con ese correo, recibirás un enlace para crear o cambiar tu contraseña.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: '/perfil' });
      }
    } catch { setMessage(mode === 'login' ? 'Revisa tu correo y contraseña. Si es tu primer ingreso y aún no tienes clave, usa «Primera vez o olvidé mi contraseña».' : 'No pudimos completar la solicitud. Inténtalo nuevamente.'); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto min-h-screen max-w-md px-6 py-12">
    <Link to="/" className="font-display text-2xl uppercase">Tiendas</Link>
    <h1 className="mt-12 font-display text-3xl uppercase">{mode === 'forgot' ? 'Crear o cambiar contraseña' : 'Acceso de administradores'}</h1>
    {mode === 'login' && <p className="mt-2 text-sm text-muted-foreground">Solo para cuentas creadas por el equipo.</p>}
    <form onSubmit={submit} className="mt-8 space-y-5">
      <label className="block space-y-2"><span>Correo electrónico</span><Input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" className="text-base" /></label>
      {mode !== 'forgot' && <label className="block space-y-2"><span>Contraseña</span>
        <div className="relative">
          <Input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={6} autoComplete="current-password" className="pr-12 text-base" />
          <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground">
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </label>}
      <Button className="w-full" disabled={busy}>{busy ? 'Un momento…' : mode === 'forgot' ? 'Enviar enlace' : 'Entrar'}</Button>
    </form>
    {message && <p role="status" className="mt-5 text-sm text-muted-foreground">{message}</p>}
    <div className="mt-5 flex flex-wrap gap-2">
      <Button variant="link" onClick={() => { setMode(mode === 'forgot' ? 'login' : 'forgot'); setMessage(''); }}>{mode === 'forgot' ? 'Volver a iniciar sesión' : 'Primera vez o olvidé mi contraseña'}</Button>
    </div>
  </main>;
}
