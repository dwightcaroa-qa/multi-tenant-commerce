import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIdentity } from '@/components/store/IdentityProvider';
import { accountQuery } from '@/lib/store.queries';

export function AccountLink({ showLabel = false, className }: { showLabel?: boolean; className?: string }) {
  const user = useIdentity();
  const { data } = useQuery({ ...accountQuery, enabled: Boolean(user) });
  const label = user ? (data?.isAdmin ? 'Administrador' : 'Mi perfil') : 'Ingresar';
  return <Button asChild variant={showLabel ? 'outline' : 'ghost'} size={user || showLabel ? 'default' : 'icon'} className={className} aria-label={user ? 'Mi perfil' : 'Iniciar sesión'}>
    <Link to={user ? '/perfil' : '/auth'}><User className="h-5 w-5" />{(user || showLabel) && <span className={showLabel ? 'inline' : 'hidden sm:inline'}>{label}</span>}</Link>
  </Button>;
}