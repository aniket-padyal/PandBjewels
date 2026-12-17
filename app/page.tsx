// Homepage: replaces the old src/App.jsx. Same sections, same order.
// "Shop by category" and "New arrivals" now show real products.
//
// The page is built once and kept ready, then refreshed at most every
// 5 minutes, or straight away when the admin changes a product
// (revalidatePath("/") in the admin actions). Fast for every visitor.
import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import Category from "@/components/home/Category";
// import FeaturedProduct from "@/components/products/FeaturedProduct";
import Footer from "@/components/common/Footer";
import NewArrival from "@/components/home/NewArrival";
import WhyChoose from "@/components/home/WhyChoose";
import { getCategoryShowcase, getNewestProducts, type CategoryShowcase } from "@/lib/products";
import type { CatalogueProduct } from "@/types/product";

export const revalidate = 300; // seconds

// Title, description and share preview come from app/layout.tsx;
// this only says "/" is the homepage's one true address
export const metadata: Metadata = { alternates: { canonical: "/" } };

const NEW_ARRIVALS_COUNT = 8;

export default async function HomePage() {
  // If the database can't be reached, the homepage still opens: the two
  // product sections are simply hidden (the hero, "Why choose us" and the
  // footer don't need the database).
  let categories: CategoryShowcase[] = [];
  let newest: CatalogueProduct[] = [];
  try {
    [categories, newest] = await Promise.all([getCategoryShowcase(), getNewestProducts(NEW_ARRIVALS_COUNT)]);
  } catch (error) {
    console.error("Homepage: product sections hidden", error instanceof Error ? error.message : error);
  }

  return (
    <>
      <Hero />
      <Category categories={categories} />
      <NewArrival products={newest} />
      <WhyChoose />
      {/* <FeaturedProduct /> */}
      <Footer />
    </>
  );
}
