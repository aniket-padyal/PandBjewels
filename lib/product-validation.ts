// Checks for the admin product form. Used on the SERVER: the admin panel is
// protected, but the data can still be wrong (typos) or faked, and the
// database should only ever get clean values.
import { MAX_QUANTITY } from "@/lib/quantity";
import type { Product } from "@/types/product";
import type { ProductField, ProductFormValues } from "@/types/admin-product";

export const PRODUCT_LIMITS = {
  nameMax: 120,
  slugMax: 80,
  codeMax: 40,
  descriptionMax: 5000,
  materialMax: 100,
  maxRupees: 1_000_000, // ₹10,00,000 per piece is far above any real price
} as const;

// Same rule as the database: lowercase letters, numbers and single dashes
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Rupees with up to 2 decimals: "180", "180.5", "180.50"
const RUPEES_PATTERN = /^\d{1,7}(\.\d{1,2})?$/;

// "Necklace Design 01" → "necklace-design-01". Used to fill in the slug
// while the admin types the name. Letters that aren't a–z or 0–9 become dashes.
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD") // "é" → "e" + accent...
    .replace(/[̀-ͯ]/g, "") // ...and drop the accent
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, PRODUCT_LIMITS.slugMax)
    .replace(/-+$/, "");
}

// "180.50" → 18050. Done with text, not decimals, so there are no rounding
// surprises like 0.1 + 0.2 = 0.30000000000000004.
export function rupeesTextToPaise(text: string): number | null {
  if (!RUPEES_PATTERN.test(text)) return null;
  const [rupees, decimals = ""] = text.split(".");
  return Number(rupees) * 100 + Number(decimals.padEnd(2, "0"));
}

// 18050 → "180.50", 18000 → "180" (for filling the form when editing)
export function paiseToRupeesText(paise: number | null): string {
  if (paise === null) return "";
  const rupees = Math.floor(paise / 100);
  const rest = paise % 100;
  return rest === 0 ? String(rupees) : `${rupees}.${String(rest).padStart(2, "0")}`;
}

// A product from the database → the form's text values (edit page)
export function productToFormValues(product: Product): ProductFormValues {
  return {
    name: product.name,
    slug: product.slug,
    product_code: product.product_code ?? "",
    description: product.description ?? "",
    category_id: String(product.category_id),
    material: product.material ?? "",
    moq: String(product.moq),
    lot_size: String(product.lot_size),
    price_min: paiseToRupeesText(product.price_min_paise),
    price_max: paiseToRupeesText(product.price_max_paise),
    contact_for_price: product.contact_for_price,
    is_published: product.is_published,
  };
}

export const EMPTY_PRODUCT_VALUES: ProductFormValues = {
  name: "",
  slug: "",
  product_code: "",
  description: "",
  category_id: "",
  material: "",
  moq: "",
  lot_size: "",
  price_min: "",
  price_max: "",
  contact_for_price: false,
  is_published: false, // new products start HIDDEN: publish once the photos are in
};

// The cleaned values, ready for the products table
export type CleanProduct = Pick<
  Product,
  | "name"
  | "slug"
  | "product_code"
  | "description"
  | "category_id"
  | "material"
  | "moq"
  | "lot_size"
  | "price_min_paise"
  | "price_max_paise"
  | "contact_for_price"
  | "is_published"
>;

const text = (formData: FormData, field: ProductField) => {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
};

// A ticked checkbox sends "on"; an unticked one sends nothing
const ticked = (formData: FormData, field: ProductField) => formData.get(field) === "on";

const wholeNumber = (value: string) => (/^\d{1,9}$/.test(value) ? Number(value) : null);

export function validateProductForm(formData: FormData): {
  values: ProductFormValues;
  errors: Partial<Record<ProductField, string>>;
  clean: CleanProduct | null;
} {
  const values: ProductFormValues = {
    name: text(formData, "name").replace(/\s+/g, " "),
    slug: text(formData, "slug").toLowerCase(),
    product_code: text(formData, "product_code").replace(/\s+/g, " "),
    description: text(formData, "description"),
    category_id: text(formData, "category_id"),
    material: text(formData, "material").replace(/\s+/g, " "),
    moq: text(formData, "moq"),
    lot_size: text(formData, "lot_size"),
    price_min: text(formData, "price_min").replace(/,/g, ""), // allow "1,200"
    price_max: text(formData, "price_max").replace(/,/g, ""),
    contact_for_price: ticked(formData, "contact_for_price"),
    is_published: ticked(formData, "is_published"),
  };
  const errors: Partial<Record<ProductField, string>> = {};

  if (values.name.length < 2) errors.name = "Please enter the product name.";
  else if (values.name.length > PRODUCT_LIMITS.nameMax)
    errors.name = `At most ${PRODUCT_LIMITS.nameMax} characters.`;

  if (!values.slug) errors.slug = "Please enter the web address name.";
  else if (values.slug.length > PRODUCT_LIMITS.slugMax || !SLUG_PATTERN.test(values.slug))
    errors.slug = "Only lowercase letters, numbers and single dashes, e.g. necklace-design-01.";

  if (values.product_code.length > PRODUCT_LIMITS.codeMax)
    errors.product_code = `At most ${PRODUCT_LIMITS.codeMax} characters.`;

  if (values.description.length > PRODUCT_LIMITS.descriptionMax)
    errors.description = `At most ${PRODUCT_LIMITS.descriptionMax} characters (now ${values.description.length}).`;

  const categoryId = wholeNumber(values.category_id);
  if (!categoryId) errors.category_id = "Please choose a category.";

  if (values.material.length > PRODUCT_LIMITS.materialMax)
    errors.material = `At most ${PRODUCT_LIMITS.materialMax} characters.`;

  const moq = wholeNumber(values.moq);
  if (!moq || moq > MAX_QUANTITY) errors.moq = `A whole number from 1 to ${MAX_QUANTITY.toLocaleString("en-IN")}.`;

  const lotSize = wholeNumber(values.lot_size);
  if (!lotSize || lotSize > MAX_QUANTITY)
    errors.lot_size = `A whole number from 1 to ${MAX_QUANTITY.toLocaleString("en-IN")}.`;

  // Prices: needed unless "Contact for price" is ticked
  let minPaise: number | null = null;
  let maxPaise: number | null = null;
  if (!values.contact_for_price) {
    const maxAllowed = PRODUCT_LIMITS.maxRupees * 100;
    minPaise = rupeesTextToPaise(values.price_min);
    maxPaise = rupeesTextToPaise(values.price_max);

    if (minPaise === null || minPaise > maxAllowed)
      errors.price_min = "Enter a price in rupees, e.g. 180 or 180.50 (or tick Contact for price).";
    if (maxPaise === null || maxPaise > maxAllowed)
      errors.price_max = "Enter a price in rupees, e.g. 250 (same as minimum if there's one price).";
    if (minPaise !== null && maxPaise !== null && minPaise > maxPaise)
      errors.price_max = "The maximum can't be lower than the minimum.";
  }

  const hasErrors = Object.keys(errors).length > 0;

  return {
    values,
    errors,
    clean: hasErrors
      ? null
      : {
          name: values.name,
          slug: values.slug,
          product_code: values.product_code || null,
          description: values.description || null,
          category_id: categoryId!,
          material: values.material || null,
          moq: moq!,
          lot_size: lotSize!,
          // "Contact for price" → no prices saved
          price_min_paise: values.contact_for_price ? null : minPaise,
          price_max_paise: values.contact_for_price ? null : maxPaise,
          contact_for_price: values.contact_for_price,
          is_published: values.is_published,
        },
  };
}
