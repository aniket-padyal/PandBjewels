// /products/<slug>, e.g. /products/necklace-design-01: one product's page.
// [slug] in the folder name means "any value here"; Next.js passes it in as params.
// Runs on the SERVER, like the catalogue.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetails from "@/components/products/ProductDetails";
import ProductGallery from "@/components/products/ProductGallery";
import { getPublishedProductBySlug } from "@/lib/products";

type Props = {
  params: Promise<{ slug: string }>;
};

// Browser tab title, e.g. "Necklace Design 01 | Ani-e&i"
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);

  return {
    title: product ? `${product.name} | Ani-e&i` : "Product not found | Ani-e&i",
  };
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
