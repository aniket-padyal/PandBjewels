// Types for the admin product form (Step 13).

// What's in the form, as the admin typed it. Numbers are text here
// (e.g. price "180.50" in RUPEES): the server turns them into real numbers.
export type ProductFormValues = {
  name: string;
  slug: string;
  product_code: string;
  description: string;
  category_id: string;
  material: string;
  moq: string;
  lot_size: string;
  price_min: string; // rupees
  price_max: string; // rupees
  contact_for_price: boolean;
  is_published: boolean;
};

export type ProductField = keyof ProductFormValues;

// What the server sends back after "Save"
export type ProductFormState = {
  status: "idle" | "error" | "saved";
  values: ProductFormValues;
  fieldErrors: Partial<Record<ProductField, string>>;
  formError: string | null;
};

// One product in the admin list
export type AdminProductRow = {
  id: number;
  name: string;
  slug: string;
  product_code: string | null;
  moq: number;
  lot_size: number;
  price_min_paise: number | null;
  price_max_paise: number | null;
  contact_for_price: boolean;
  is_published: boolean;
  category: { name: string };
  mainImageUrl: string | null;
};
