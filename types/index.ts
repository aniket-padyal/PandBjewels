// Shared TypeScript types.
// A "type" describes the shape of an object, so the editor can warn us
// if we forget a field or use the wrong kind of value.

// One link in the navbar
export type NavItem = {
  id: number;
  label: string;
  href: string; // where the link goes, "#" = page not built yet
};

// One point in the "Why Choose Us" section
export type WhyItem = {
  heading: string;
  info: string;
};

// One card in the "Shop by category" section
export type CategoryItem = {
  imgLink: string;
  heading: string;
};

// TEMPORARY demo product (hard-coded data in lib/constants.ts).
// The real Product type (MOQ, lot size, price range...) comes in Step 3 with the database.
export type DemoProduct = {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  material: string;
  gemstone: string | null;
  rating: number;
  reviews: number;
  featured: boolean;
  inStock: boolean;
};
