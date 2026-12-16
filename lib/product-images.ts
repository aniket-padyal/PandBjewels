// Shared rules for product photos in Supabase Storage (Step 13b).
// Used in the browser (upload) AND on the server (checking, deleting),
// so both always agree on the bucket, the file names and the addresses.
import { supabaseUrl } from "@/lib/supabase/env";

// The Storage bucket (see supabase/sql/007_product_image_storage.sql)
export const PRODUCT_IMAGES_BUCKET = "product-images";

// Same limits as the bucket. The browser checks them first for a clear
// message; the bucket refuses anything else anyway.
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Every photo's public address starts with this, e.g.
// https://<project>.supabase.co/storage/v1/object/public/product-images/products/12/<id>.jpg
export const PUBLIC_IMAGE_PREFIX = `${supabaseUrl}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;

// File names: products/<product id>/<random id>.jpg
// The random id means two uploads never overwrite each other.
const PATH_PATTERN = /^products\/(\d+)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

// A new file name for an upload (browser)
export function newImagePath(productId: number): string {
  return `products/${productId}/${crypto.randomUUID()}.jpg`;
}

// True only for a file name in OUR pattern that belongs to THIS product
export function isValidImagePath(path: string, productId: number): boolean {
  const match = PATH_PATTERN.exec(path);
  return match !== null && Number(match[1]) === productId;
}

export function publicImageUrl(path: string): string {
  return PUBLIC_IMAGE_PREFIX + path;
}

// The file name inside the bucket, from a photo's address. null for photos
// that aren't in our bucket (e.g. the demo photos in /public/product-img).
export function storagePathFromUrl(url: string): string | null {
  return url.startsWith(PUBLIC_IMAGE_PREFIX) ? url.slice(PUBLIC_IMAGE_PREFIX.length) : null;
}
