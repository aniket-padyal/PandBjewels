"use server"; // Runs ONLY on the server

// Admin product changes: add, edit, hide/show, delete.
// Two locks on every change:
//   1. requireAdmin() here (not logged in / not admin → sent away)
//   2. the database rules (006_admin_product_rules.sql) only let admins write
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { PRODUCT_IMAGES_BUCKET, storagePathFromUrl } from "@/lib/product-images";
import { validateProductForm } from "@/lib/product-validation";
import { createClient } from "@/lib/supabase/server";
import type { ProductFormState } from "@/types/admin-product";

const TRY_AGAIN = "Sorry, saving didn't work. Please try again.";

// Turns database errors into messages next to the right field
function databaseError(
  error: { code?: string; message: string },
  state: Omit<ProductFormState, "status" | "formError">,
): ProductFormState {
  // 23505 = "this value already exists" (unique rule)
  if (error.code === "23505" && error.message.includes("slug")) {
    return { ...state, status: "error", formError: null, fieldErrors: { slug: "Another product already uses this web address name." } };
  }
  if (error.code === "23505" && error.message.includes("product_code")) {
    return { ...state, status: "error", formError: null, fieldErrors: { product_code: "Another product already has this design code." } };
  }
  // 23503 = the category doesn't exist (any more)
  if (error.code === "23503") {
    return { ...state, status: "error", formError: null, fieldErrors: { category_id: "This category doesn't exist. Please choose another." } };
  }
  console.error("Admin product save failed", error.code, error.message);
  return { ...state, status: "error", formError: TRY_AGAIN };
}

// The public pages show the new data straight away
function refreshPublicPages(slug?: string) {
  revalidatePath("/"); // homepage: New arrivals + Shop by category
  revalidatePath("/products");
  if (slug) revalidatePath(`/products/${slug}`);
  revalidatePath("/admin/products");
}

// ---------- Add ----------

export async function createProduct(
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const { values, errors, clean } = validateProductForm(formData);
  if (!clean) {
    return { status: "error", values, fieldErrors: errors, formError: "Please check the highlighted fields." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("products").insert(clean).select("id").single();

  if (error) return databaseError(error, { values, fieldErrors: {} });

  refreshPublicPages(clean.slug);
  // To the edit page, where photos can be added (Step 13b)
  redirect(`/admin/products/${data.id}?created=1`);
}

// ---------- Edit ----------

// `productId` is filled in by the page with .bind(), the rest comes from the form
export async function updateProduct(
  productId: number,
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const { values, errors, clean } = validateProductForm(formData);
  if (!clean) {
    return { status: "error", values, fieldErrors: errors, formError: "Please check the highlighted fields." };
  }
  if (!Number.isInteger(productId) || productId <= 0) {
    return { status: "error", values, fieldErrors: {}, formError: TRY_AGAIN };
  }

  const supabase = await createClient();

  // The old slug, so its old page address is refreshed too if it changed
  const { data: before } = await supabase.from("products").select("slug").eq("id", productId).maybeSingle();

  // .select("id") tells us if a row was really changed: if the rules refuse,
  // Supabase changes nothing WITHOUT an error, so an empty result = not saved.
  const { data, error } = await supabase
    .from("products")
    .update(clean)
    .eq("id", productId)
    .select("id");

  if (error) return databaseError(error, { values, fieldErrors: {} });
  if (!data || data.length === 0) {
    return { status: "error", values, fieldErrors: {}, formError: "This product doesn't exist any more." };
  }

  refreshPublicPages(clean.slug);
  if (before?.slug && before.slug !== clean.slug) revalidatePath(`/products/${before.slug}`);

  return { status: "saved", values, fieldErrors: {}, formError: null };
}

// ---------- Hide / show (button in the list) ----------

export async function setProductPublished(productId: number, publish: boolean) {
  await requireAdmin();
  if (!Number.isInteger(productId) || productId <= 0) return;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .update({ is_published: publish === true })
    .eq("id", productId)
    .select("slug");

  if (error) {
    console.error("Admin hide/show failed", error.code, error.message);
    throw new Error("Could not change the product's visibility");
  }
  refreshPublicPages(data?.[0]?.slug);
}

// ---------- Delete (button on the edit page) ----------

export async function deleteProduct(productId: number) {
  await requireAdmin();
  if (!Number.isInteger(productId) || productId <= 0) return;

  const supabase = await createClient();

  // Remember its photo files first: the photo ROWS are deleted together with
  // the product (database: on delete cascade), but the FILES in Storage aren't.
  const { data: images } = await supabase
    .from("product_images")
    .select("image_url")
    .eq("product_id", productId);
  const filePaths = (images ?? [])
    .map((image) => storagePathFromUrl(image.image_url))
    .filter((path): path is string => path !== null);

  // Old inquiries keep their own copy of the product's name and code.
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .select("slug");

  if (error) {
    console.error("Admin delete failed", error.code, error.message);
    throw new Error("Could not delete the product");
  }

  // The product is gone: now remove its photo files too (Step 13b).
  // If this fails, only unused files are left behind, so just log it.
  if (data && data.length > 0 && filePaths.length > 0) {
    const { error: removeError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .remove(filePaths);
    if (removeError) console.error("Admin delete: photo files not removed", removeError.message);
  }

  refreshPublicPages(data?.[0]?.slug);
  redirect("/admin/products?deleted=1");
}
