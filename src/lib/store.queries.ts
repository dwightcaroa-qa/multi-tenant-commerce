import { queryOptions } from '@tanstack/react-query';
import { getCatalog, getAccount, getAdminStore, getMasterStores, getStoreDirectory } from './store.functions';

export const storeDirectoryQuery = queryOptions({ queryKey: ['store-directory'], queryFn: () => getStoreDirectory(), staleTime: 30000 });

export const tenantCatalogQuery = (slug = 'segundo-paso') => queryOptions({ queryKey: ['catalog', slug], queryFn: () => getCatalog({ data: { slug } }), staleTime: 30000, refetchInterval: 1800000 });
export const catalogQuery = tenantCatalogQuery();
export const accountQuery = queryOptions({ queryKey: ['account'], queryFn: () => getAccount() });
export const adminStoreQuery = (storeId: string) => queryOptions({ queryKey: ['admin-store', storeId], queryFn: () => getAdminStore({ data: { storeId } }) });
export const masterStoresQuery = queryOptions({ queryKey: ['master-stores'], queryFn: () => getMasterStores() });
