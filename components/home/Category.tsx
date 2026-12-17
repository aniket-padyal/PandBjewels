// "Shop by category" on the homepage. Same look as before (tall photo,
// category name below), but now with REAL data: each category shows the
// main photo of its newest product, and tapping it opens the catalogue
// filtered by that category (e.g. /products?category=necklace).
// Before, the photos were links to Google search thumbnails: someone
// else's pictures, which could disappear at any time.
import Image from "next/image";
import Link from "next/link";
import type { CategoryShowcase } from "@/lib/products";

type Props = {
  categories: CategoryShowcase[];
};

const Category = ({ categories }: Props) => {
  // No category has a photo yet → hide the section instead of showing empty boxes
  if (categories.length === 0) return null;

  return (
    <section className="flex min-h-svh flex-col items-center justify-center px-4 py-16 sm:px-8">
      <h2 className="font-(family-name:--heading-font) text-center text-3xl mb-10">Shop by category</h2>

      {/* Phones: 2 per row; then up to 4 per row, centred */}
      <ul className="grid w-full max-w-6xl grid-cols-2 gap-4 sm:gap-8 md:flex md:flex-wrap md:justify-center">
        {categories.map((item) => (
          <li key={item.slug} className="md:w-52 lg:w-64">
            <Link href={`/products?category=${encodeURIComponent(item.slug)}`} className="group block">
              <div className="relative aspect-300/380 overflow-hidden rounded bg-gray-100 dark:bg-white/5">
                <Image
                  src={item.image.image_url}
                  alt={item.image.alt_text ?? item.name}
                  fill
                  sizes="(min-width: 1024px) 256px, (min-width: 768px) 208px, 50vw"
                  className="object-cover transition-transform duration-400 ease-out group-hover:scale-95"
                />
              </div>
              <p className="mt-3 text-center text-xl sm:mt-5 sm:text-2xl">{item.name}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Category;
