// /products/<slug>, e.g. /products/necklace-design-01: one product's page.
// [slug] in the folder name means "any value here"; Next.js passes it in as params.
// Runs on the SERVER, like the catalogue.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetails from "@/components/products/ProductDetails";
import ProductGallery from "@/components/products/ProductGallery";
import { formatPriceRange } from "@/lib/format";
import { getPublishedProductBySlug } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

// Tab title, Google description and WhatsApp preview for this product.
// The preview shows the product's main photo, e.g.
//   Necklace Design 01 | Ani e&i
//   Necklace in Kundan. MOQ 24 pcs, lot of 12. ₹180 – ₹250 / piece. …
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  const facts = [
    `${product.category.name}${product.material ? ` in ${product.material}` : ""}${product.product_code ? ` (${product.product_code})` : ""}.`,
    `MOQ ${product.moq} pcs, lot of ${product.lot_size}.`,
    `${formatPriceRange(product.price_min_paise, product.price_max_paise, product.contact_for_price)}.`,
    "Wholesale imitation jewellery, send an inquiry for a quote.",
  ].join(" ");

  const main = product.images[0];
  return pageMetadata({
    title: product.name,
    // Google shows about 160 characters
    description: facts.length > 160 ? `${facts.slice(0, 157)}…` : facts,
    path: `/products/${product.slug}`,
    image: main ? { url: main.image_url, alt: main.alt_text ?? product.name } : undefined,
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  // If this throws (database problem), app/products/error.tsx is shown.
  const product = await getPublishedProductBySlug(slug);

  // No such product, or it's hidden → show not-found.tsx
  if (!product) {
    notFound();
  }

  return (
    <section className="px-4 sm:px-8">
      <Link href="/products" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-[#E8E2D0]">
        ← Back to catalogue
      </Link>

      {/* Phones: photos on top, details below. Laptops: side by side. */}
      <div className="mt-4 grid gap-8 md:grid-cols-2 md:gap-12">
        <ProductGallery images={product.images} productName={product.name} />
        <ProductDetails product={product} />
      </div>
    </section>
  );
}
