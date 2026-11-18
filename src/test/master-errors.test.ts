import { describe, expect, it } from 'vitest';
import { masterActionError } from '@/lib/master-errors';

describe('Master registration failure classification', () => {
  it('classifies plain duplicate-address errors instead of losing their cause', () => {
    const result = masterActionError({ code: '23505', message: 'duplicate key value violates unique constraint "stores_slug_key"' });
    expect(result).not.toEqual(masterActionError(null));
    expect(result).not.toContain('stores_slug_key');
  });
  it('distinguishes missing permissions from an expired session', () => {
    expect(masterActionError({ code: '42501' })).not.toEqual(masterActionError({ code: 'PGRST301' }));
  });
  it('handles plain RPC validation errors separately from unexpected failures', () => {
    expect(masterActionError({ message: 'Datos de tienda inválidos' })).not.toEqual(masterActionError({ message: 'unexpected internal details' }));
  });
  it('does not reveal unknown database errors', () => {
    expect(masterActionError({ code: 'XX000', message: 'private database details' })).toEqual(masterActionError(null));
  });
});