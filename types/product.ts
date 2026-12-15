// TypeScript types that match the Supabase tables in
// supabase/sql/001_product_tables.sql. If a column changes there, change it here too.
//
// "number | null" means the value can be empty in the database.
// Dates come from Supabase as text (ISO format, e.g. "2026-12-15T10:30:00+00:00").

// One row of the `categories` table
export type Category = {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
};

// One row of the `products` table
export type Product = {
  id: number;
  name: string;
  slug: string;
  product_code: string | null;
  description: string | null;
  category_id: number;
  material: string | null;
  moq: number; // minimum order quantity, in pieces
  lot_size: number; // pieces per lot
  price_min_paise: number | null; // smallest unit: ₹120.00 = 12000
  price_max_paise: number | null;
  contact_for_price: boolean;
  is_published: boolean;
  created_at: string;
};

// One row of the `product_images` table
export type ProductImage = {
  id: number;
  product_id: number;
  image_url: string;
  alt_text: string | null;
  sort_order: number; // 0 = main photo
  created_at: string;
};
