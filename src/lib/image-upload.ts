import { supabase } from '@/integrations/supabase/client';

export async function uploadImage(file: File, bucket: 'store-images' | 'profile-photos', folder: string) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Selecciona una foto JPG, PNG o WebP.');
  if (file.size > 10 * 1024 * 1024) throw new Error('La foto debe pesar menos de 10 MB.');
  const ext = file.type.split('/')[1];
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type });
  if (error) throw new Error('No se pudo subir la foto. Inténtalo nuevamente.');
  return path;
}