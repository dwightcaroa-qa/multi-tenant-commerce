import { supabase } from '@/integrations/supabase/client';

export async function uploadImage(file: File, bucket: 'store-images' | 'profile-photos', folder: string) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Selecciona una foto JPG, PNG o WebP.');
  if (file.size > 10 * 1024 * 1024) throw new Error('La foto debe pesar menos de 10 MB.');
  const body = await optimize(file);
  const ext = body.type.split('/')[1];
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, body, { contentType: body.type });
  if (error) throw new Error('No se pudo subir la foto. Inténtalo nuevamente.');
  return path;
}

/** Resize to at most 1600px and re-encode as WebP; falls back to the original file. */
async function optimize(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/webp', 0.82));
    return blob && blob.size < file.size ? blob : file;
  } catch { return file; }
}
