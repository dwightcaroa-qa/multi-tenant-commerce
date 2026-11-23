import sneaker from "@/assets/sneaker.jpg";
import boot from "@/assets/boot.jpg";
import formal from "@/assets/formal.jpg";

export type Category = string;
export interface Product {
  store_id?: string;
  deleted?: boolean;
  id: string;
  brand: string;
  model: string;
  size: string;
  condition: string;
  price: number;
  image: string;
  category: Category;
  stock?: number;
  sold?: number;
  last_sold_at?: string | null;
  status?: string;
  reserved?: number;
  variants?: { id: string; label: string; options?: Record<string, string>; stock: number; reserved?: number; price?: number | null }[];
  images?: string[];
  attributes?: Record<string, string>;
  created_at?: string;
  variant_id?: string;
  selected_options?: Record<string, string>;
}

export const categories: { id: Category | "todo"; label: string }[] = [
  { id: "todo", label: "Inicio" },
  { id: "zapatillas", label: "Zapatillas" },
  { id: "botines", label: "Botines / Borcegos" },
  { id: "formales", label: "Zapatos Formales" },
  { id: "accesorios", label: "Accesorios" },
];

export const products: Product[] = [
  { id: "p1", brand: "New Balance", model: "990v3 Grey", size: "42", condition: "Excelente estado", price: 54990, image: sneaker, category: "zapatillas" },
  { id: "p2", brand: "Dr. Martens", model: "1460 Black Smooth", size: "41", condition: "Ligeros detalles de uso", price: 49990, image: boot, category: "botines" },
  { id: "p3", brand: "Florsheim", model: "Oxford Cap Toe", size: "43", condition: "Excelente estado", price: 39990, image: formal, category: "formales" },
  { id: "p4", brand: "New Balance", model: "990 Vintage", size: "40", condition: "Ligeros detalles de uso", price: 34990, image: sneaker, category: "zapatillas" },
  { id: "p5", brand: "Caterpillar", model: "Borcego Combat", size: "44", condition: "Buen estado", price: 42990, image: boot, category: "botines" },
  { id: "p6", brand: "Clarks", model: "Oxford Cuero Café", size: "42", condition: "Como nuevo", price: 44990, image: formal, category: "formales" },
];

export const formatCLP = (n: number) => "$" + n.toLocaleString("es-CL");
