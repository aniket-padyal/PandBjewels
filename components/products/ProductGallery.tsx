"use client"; // Runs in the browser: tapping a thumbnail changes the big photo

// Product photos: one big photo, with small thumbnails underneath.
import { useState } from "react";
import Image from "next/image";
import type { ProductDetail } from "@/types/product";

type Props = {
  images: ProductDetail["images"];
  productName: string;
};

const ProductGallery = ({ images, productName }: Props) => {
  // Which photo is shown big (0 = main photo)
  const [selected, setSelected] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-gray-500">
        Photo coming soon
      </div>
    );
  }

  const current = images[selected];

  return (
    <div>
      {/* Big photo */}
      <div className="relative aspect-square overflow-hidden rounded bg-gray-100 dark:bg-white/5">
        <Image
          src={current.image_url}
          alt={current.alt_text ?? productName}
          fill
          // At the top of the page: the browser starts downloading it first
          // (preload), before the rest of the page
          preload
          // Full width on phones, about half the screen on laptops
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {/* Thumbnails (only when there's more than one photo) */}
      {images.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === selected}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded border-2 ${
                index === selected ? "border-gray-900 dark:border-[#E8E2D0]" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={image.image_url}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
