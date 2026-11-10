import { queryOptions } from '@tanstack/react-query';
import { getCatalog, getAccount } from './store.functions';

export const catalogQuery = queryOptions({ queryKey: ['catalog'], queryFn: () => getCatalog(), staleTime: 30000, refetchInterval: 1800000 });
export const accountQuery = queryOptions({ queryKey: ['account'], queryFn: () => getAccount() });