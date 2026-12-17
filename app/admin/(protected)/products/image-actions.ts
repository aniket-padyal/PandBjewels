"use server"; // Runs ONLY on the server

// Admin photo actions (Step 13b): record an uploaded photo, set the main photo,
// delete a photo. The upload itself goes from the browser straight to Supabase
// Storage (Server Actions accept at most 1 MB); these actions do the rest.
// Two locks: requireAdmin() here, and the database/Storage rules (007_...sql).
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import {
  isValidImagePath,
  PRODUCT_IMAGES_BUCKET,
  publicImageUrl,
  storagePathFromUrl,
} from "@/lib/product-images";
import { createClient } from "@/lib/supabase/server";

export type ImageActionResult = { ok: true } | { ok: false; error: string };

const TRY_AGAIN = "Sorry, that didn't work. Please try again.";

const validId = (value: number) => Number.isInteger(value) && value > 0;

// Admin edit page + the product's public pages show the change straight away
async function refreshPages(productId: number) {
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("slug").eq("id", productId).maybeSingle();
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/"); // homepage photos (Shop by category, New arrivals)
  if (data?.slug) revalidatePath(`/products/${data.slug}`);
}

// ---------- After an upload: save the photo's row ----------

export async function addProductImage(productId: number, path: string): Promise<ImageActionResult> {
  await requireAdmin();

  // The browser only tells us the file NAME. It must be in our pattern for
  // THIS product (products/<id>/<random>.jpg). The address is built here.
  if (!validId(productId) || typeof path !== "string" || !isValidImagePath(path, productId)) {
    return { ok: false, error: TRY_AGAIN };
  }

  const supabase = await createClient();

  // Is the file really in Storage? (Stops rows pointing at nothing.)
  const folder = `products/${productId}`;
  const fileName = path.slice(folder.length + 1);
  const { data: files, error: listError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .list(folder, { search: fileName });
  if (listError || !files?.some((file) => file.name === fileName)) {
    console.error("Admin photo: uploaded file not found", listError?.message);
    return { ok: false, error: "The upload didn't arrive. Please try again." };
  }

  // New photos go to the END; the first photo of a product becomes the main one
  const { data: last } = await supabase
    .from("product_images")
    .select("sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("product_images").insert({
    product_id: productId,
    image_url: publicImageUrl(path),
    alt_text: null, // the pages use the product name instead
    sort_order: last ? last.sort_order + 1 : 0,
  });

  if (error) {
    console.error("Admin photo: saving the row failed", error.code, error.message);
    return { ok: false, error: TRY_AGAIN };
  }

  await refreshPages(productId);
  return { ok: true };
}

// ---------- Set as main photo ----------

export async function setMainProductImage(
  productId: number,
  imageId: number,
): Promise<ImageActionResult> {
  await requireAdmin();
  if (!validId(productId) || !validId(imageId)) return { ok: false, error: TRY_AGAIN };

  const supabase = await createClient();
  const { data: images, error } = await supabase
    .from("product_images")
    .select("id")
    .eq("product_id", productId)
    .order("sort_order")
    .order("id");

  if (error || !images?.some((image) => image.id === imageId)) {
    return { ok: false, error: TRY_AGAIN };
  }

  // New order: the chosen photo first (0), the others keep their order (1, 2, ...)
  const newOrder = [imageId, ...images.map((image) => image.id).filter((id) => id !== imageId)];
  for (const [position, id] of newOrder.entries()) {
    const { error: updateError } = await supabase
      .from("product_images")
      .update({ sort_order: position })
      .eq("id", id)
      .eq("product_id", productId);
    if (updateError) {
      console.error("Admin photo: reorder failed", updateError.code, updateError.message);
      return { ok: false, error: TRY_AGAIN };
    }
  }

  await refreshPages(productId);
  return { ok: true };
}

// ---------- Delete a photo (row AND file) ----------

export async function deleteProductImage(
  productId: number,
  imageId: number,
): Promise<ImageActionResult> {
  await requireAdmin();
  if (!validId(productId) || !validId(imageId)) return { ok: false, error: TRY_AGAIN };

  const supabase = await createClient();
  const { data: deleted, error } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId)
    .eq("product_id", productId)
    .select("image_url");

  if (error || !deleted || deleted.length === 0) {
    if (error) console.error("Admin photo: delete failed", error.code, error.message);
    return { ok: false, error: TRY_AGAIN };
  }

  // Also remove the file, if it's one of ours. (Demo photos in /public stay:
  // they're part of the code.)
  const path = storagePathFromUrl(deleted[0].image_url);
  if (path) {
    const { error: removeError } = await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([path]);
    if (removeError) console.error("Admin photo: file not removed", removeError.message);
  }

  await refreshPages(productId);
  return { ok: true };
}
