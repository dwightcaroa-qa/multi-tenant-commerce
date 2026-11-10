import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIdentity } from '@/components/store/IdentityProvider';
import { accountQuery } from '@/lib/store.queries';

export function AccountLink() {
  const user = useIdentity();
  const { data } = useQuery({ ...accountQuery, enabled: Boolean(user) });
  return <Button asChild variant="ghost" size={user ? 'default' : 'icon'} aria-label={user ? 'Mi perfil' : 'Cuenta'}>
    <Link to={user ? '/perfil' : '/auth'}><User className="h-5 w-5" />{user && <span className="hidden sm:inline">{data?.isAdmin ? 'Administrador' : 'Mi perfil'}</span>}</Link>
  </Button>;
}