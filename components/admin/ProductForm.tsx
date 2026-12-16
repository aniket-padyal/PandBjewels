"use client"; // Runs in the browser: errors, "Saving…", slug filled in from the name

// The admin form to ADD or EDIT a product. The page passes in the right
// Server Action (createProduct, or updateProduct for one product).
import { useActionState, useState } from "react";
import FormField from "@/components/basket/FormField";
import { PRODUCT_LIMITS, slugify } from "@/lib/product-validation";
import type { Category } from "@/types/product";
import type { ProductField, ProductFormState, ProductFormValues } from "@/types/admin-product";

type Props = {
  mode: "create" | "edit";
  action: (previous: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  initialValues: ProductFormValues;
  categories: Pick<Category, "id" | "name">[];
  materials: string[]; // already used materials, offered as suggestions
};

const INPUT =
  "block w-full rounded border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1c1a16] px-3 py-2 outline-none focus:border-gray-900 dark:focus:border-[#E8E2D0] aria-invalid:border-red-700 dark:aria-invalid:border-red-400 disabled:opacity-50";

const ProductForm = ({ mode, action, initialValues, categories, materials }: Props) => {
  const [state, formAction, pending] = useActionState(action, {
    status: "idle",
    values: initialValues,
    fieldErrors: {},
    formError: null,
  } satisfies ProductFormState);

  const values = state.values;
  const errors = state.fieldErrors;

  // Name and slug are linked while adding: typing the name fills in the slug,
  // until the admin changes the slug by hand. When editing, the slug stays as
  // it is (changing it changes the product's web address).
  const [name, setName] = useState(initialValues.name);
  const [slug, setSlug] = useState(initialValues.slug);
  const [slugEditedByHand, setSlugEditedByHand] = useState(mode === "edit");
  const [contactForPrice, setContactForPrice] = useState(initialValues.contact_for_price);

  const fieldProps = (field: ProductField) => ({
    id: `product-${field}`,
    name: field,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `product-${field}-error` : undefined,
    className: INPUT,
  });

  return (
    <form action={formAction} noValidate className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="product-name" label="Product name" error={errors.name}>
          <input
            {...fieldProps("name")}
            type="text"
            maxLength={PRODUCT_LIMITS.nameMax}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (!slugEditedByHand) setSlug(slugify(event.target.value));
            }}
          />
        </FormField>

        <FormField id="product-slug" label="Web address name (slug)" error={errors.slug}>
          <input
            {...fieldProps("slug")}
            type="text"
            maxLength={PRODUCT_LIMITS.slugMax}
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setSlugEditedByHand(true);
            }}
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Page address: /products/{slug || "…"}
            {mode === "edit" && " · Changing it breaks links that were already shared."}
          </p>
        </FormField>

        <FormField id="product-product_code" label="Design code" optional error={errors.product_code}>
          <input
            {...fieldProps("product_code")}
            type="text"
            maxLength={PRODUCT_LIMITS.codeMax}
            defaultValue={values.product_code}
            placeholder="e.g. NK-101"
          />
        </FormField>

        <FormField id="product-category_id" label="Category" error={errors.category_id}>
          <select {...fieldProps("category_id")} key={values.category_id} defaultValue={values.category_id}>
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="product-material" label="Material" optional error={errors.material}>
          {/* list= shows the materials already used, so the spelling stays the
              same (the catalogue's material filter needs exact matches) */}
          <input
            {...fieldProps("material")}
            type="text"
            list="material-suggestions"
            maxLength={PRODUCT_LIMITS.materialMax}
            defaultValue={values.material}
            placeholder="e.g. Brass, gold plated"
          />
          <datalist id="material-suggestions">
            {materials.map((material) => (
              <option key={material} value={material} />
            ))}
          </datalist>
        </FormField>
      </div>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-2 text-lg font-bold">Order size</legend>
        <FormField id="product-moq" label="Minimum order (MOQ), pieces" error={errors.moq}>
          <input {...fieldProps("moq")} type="number" inputMode="numeric" min={1} defaultValue={values.moq} />
        </FormField>
        <FormField id="product-lot_size" label="Lot size, pieces per lot" error={errors.lot_size}>
          <input
            {...fieldProps("lot_size")}
            type="number"
            inputMode="numeric"
            min={1}
            defaultValue={values.lot_size}
          />
        </FormField>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-2 text-lg font-bold">Price per piece (₹)</legend>
        <label className="flex items-center gap-2 sm:col-span-2">
          <input
            type="checkbox"
            name="contact_for_price"
            checked={contactForPrice}
            onChange={(event) => setContactForPrice(event.target.checked)}
            className="h-4 w-4"
          />
          Contact for price (don&apos;t show a price)
        </label>
        <FormField id="product-price_min" label="From (₹)" error={errors.price_min}>
          <input
            {...fieldProps("price_min")}
            type="text"
            inputMode="decimal"
            defaultValue={values.price_min}
            placeholder="180"
            disabled={contactForPrice}
          />
        </FormField>
        <FormField id="product-price_max" label="To (₹)" error={errors.price_max}>
          <input
            {...fieldProps("price_max")}
            type="text"
            inputMode="decimal"
            defaultValue={values.price_max}
            placeholder="250"
            disabled={contactForPrice}
          />
        </FormField>
      </fieldset>

      <FormField id="product-description" label="Description" optional error={errors.description}>
        <textarea
          {...fieldProps("description")}
          rows={5}
          maxLength={PRODUCT_LIMITS.descriptionMax}
          defaultValue={values.description}
        />
      </FormField>

      <label className="flex items-start gap-2">
        {/* key: re-draw with the value the server sent back (defaultChecked applies once) */}
        <input
          key={String(values.is_published)}
          type="checkbox"
          name="is_published"
          defaultChecked={values.is_published}
          className="mt-1 h-4 w-4"
        />
        <span>
          <span className="font-medium">Published</span>
          <span className="block text-sm text-gray-600 dark:text-gray-400">
            Shown in the catalogue. Leave unticked to keep it hidden (e.g. until the photos are added).
          </span>
        </span>
      </label>

      {state.formError && (
        <p
          role="alert"
          className="rounded border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-950/40 dark:text-red-300"
        >
          {state.formError}
        </p>
      )}
      {state.status === "saved" && !pending && (
        <p role="status" className="rounded bg-green-50 px-4 py-3 text-sm text-green-800 dark:bg-green-900/30 dark:text-green-300">
          Saved ✓
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full sm:w-auto cursor-pointer rounded bg-gray-900 px-8 py-3 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9] disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Saving…" : mode === "create" ? "Add product" : "Save changes"}
      </button>
    </form>
  );
};

export default ProductForm;
