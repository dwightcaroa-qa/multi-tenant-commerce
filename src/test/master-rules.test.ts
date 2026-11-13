import { describe, expect, it } from 'vitest';
import { masterAccessSchema, masterContactSchema } from '@/lib/master.schemas';

const storeId = '00000000-0000-4000-8000-000000000001';
describe('Master administration rules', () => {
  it('accepts the administrator email and international WhatsApp number', () => {
    expect(masterContactSchema.parse({storeId,email:' ErikXXX89@gmail.com ',phone:'56978678796'})).toEqual({storeId,email:'erikxxx89@gmail.com',phone:'56978678796'});
  });
  it('rejects contact data without a valid email', () => {
    expect(masterContactSchema.safeParse({storeId,email:'erikxxx89',phone:'56978678796'}).success).toBe(false);
  });
  it('requires an explicit suspension state rather than a truthy string', () => {
    expect(masterAccessSchema.parse({storeId,suspended:false}).suspended).toBe(false);
    expect(masterAccessSchema.safeParse({storeId,suspended:'false'}).success).toBe(false);
  });
  it('requires a unique store identifier for every access change', () => {
    expect(masterAccessSchema.safeParse({storeId:'',suspended:true}).success).toBe(false);
  });
});