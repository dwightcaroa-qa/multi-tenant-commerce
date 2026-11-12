import { z } from 'zod';

export const productSchema = z.object({
  id: z.string().min(1), brand: z.string().trim().min(1), model: z.string().trim().min(1),
  size: z.string().trim().min(1), condition: z.string().trim().min(1),
  price: z.number().int().min(0), image: z.string(),
  stock: z.number().int().min(0).default(1), sold: z.number().int().min(0).default(0),
  category: z.enum(['zapatillas','botines','formales','accesorios']),
});