"use client"; // Runs in the browser: picks files, shrinks and uploads them

// The "Photos" section on the admin edit page (Step 13b):
// thumbnails (first = main photo), Upload, Set as main, Delete.
//
// Upload, per photo:
//   1. check the type (JPG/PNG/WebP)
//   2. shrink it in the browser (lib/resize-image.ts)
//   3. upload it straight to Supabase Storage with the admin's login
//      (Storage rules: only admins may upload)
//   4. ask the server to save the photo's row (addProductImage)
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  addProductImage,
  deleteProductImage,
  setMainProductImage,
} from "@/app/admin/(protected)/products/image-actions";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  newImagePath,
  PRODUCT_IMAGES_BUCKET,
} from "@/lib/product-images";
import { resizeImage } from "@/lib/resize-image";
import { createClient } from "@/lib/supabase/client";
import type { ProductImage } from "@/types/product";

type Props = {
  productId: number;
  productName: string;
  images: Pick<ProductImage, "id" | "image_url" | "sort_order">[];
};

const SMALL_BUTTON =
  "cursor-pointer rounded border border-gray-300 dark:border-white/20 bg-white/90 dark:bg-[#1c1a16]/90 px-2 py-1 text-xs hover:bg-gray-100 dark:hover:bg-white/10 disabled:cursor-wait disabled:opacity-50";

const ProductImages = ({ productId, productName, images }: Props) => {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string | null>(null); // "Uploading 2 of 3…"
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, startTransition] = useTransition(); // Set as main / Delete running

  const working = progress !== null || busy;

  const uploadFiles = async (files: File[]) => {
    const supabase = createClient();
    const newProblems: string[] = [];

    for (const [index, file] of files.entries()) {
      setProgress(`Uploading ${index + 1} of ${files.length}…`);

      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        newProblems.push(`${file.name}: only JPG, PNG or WebP photos are allowed.`);
        continue;
      }

      let photo: Blob;
      try {
        photo = await resizeImage(file);
      } catch {
        newProblems.push(`${file.name}: couldn't read this photo. Try a JPG.`);
        continue;
      }
      if (photo.size > MAX_IMAGE_BYTES) {
        newProblems.push(`${file.name}: still bigger than 5 MB after shrinking.`);
        continue;
      }

      const path = newImagePath(productId);
      const { error: uploadError } = await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .upload(path, photo, {
          contentType: "image/jpeg",
          upsert: false, // never overwrite an existing file
          cacheControl: "31536000", // browsers may keep it for a year (names never repeat)
        });
      if (uploadError) {
        newProblems.push(`${file.name}: upload failed (${uploadError.message}).`);
        continue;
      }

      const result = await addProductImage(productId, path);
      if (!result.ok) {
        newProblems.push(`${file.name}: ${result.error}`);
        // Saving the row failed: remove the file again, so nothing is left unused
        await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([path]);
      }
    }

    setProblems(newProblems);
    setProgress(null);
    if (fileInput.current) fileInput.current.value = ""; // same file can be chosen again
    router.refresh(); // show the new thumbnails
  };

  const runAction = (action: () => Promise<{ ok: boolean; error?: string }>) => {
    startTransition(async () => {
      const result = await action();
      setProblems(result.ok ? [] : [result.error ?? "Sorry, that didn't work."]);
      router.refresh();
    });
  };

  return (
    <section aria-labelledby="photos-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="photos-heading" className="text-lg font-bold">
            Photos
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            The first photo is the main one (shown in the catalogue). JPG, PNG or WebP.
          </p>
        </div>
        <label
          className={`cursor-pointer rounded bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9] ${
            working ? "pointer-events-none opacity-60" : ""
          }`}
        >
          {progress ?? "+ Upload photos"}
          <input
            ref={fileInput}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            multiple
            disabled={working}
            className="sr-only"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              if (files.length > 0) void uploadFiles(files);
            }}
          />
        </label>
      </div>

      {problems.length > 0 && (
        <ul
          role="alert"
          className="mt-4 space-y-1 rounded border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-950/40 dark:text-red-300"
        >
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      )}

      {images.length === 0 ? (
        <p className="mt-4 rounded border border-dashed border-gray-300 dark:border-white/20 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
          No photos yet. The catalogue shows &quot;Photo coming soon&quot;.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {images.map((image, index) => (
            <li key={image.id} className="overflow-hidden rounded border border-gray-200 dark:border-white/10">
              <div className="relative aspect-square bg-gray-100 dark:bg-white/5">
                <Image
                  src={image.image_url}
                  alt={`${productName}, photo ${index + 1}`}
                  fill
                  sizes="(max-width: 640px) 50vw, 200px"
                  className="object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded bg-gray-900 px-2 py-0.5 text-xs text-white">
                    Main
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2 p-2">
                {index !== 0 && (
                  <button
                    type="button"
                    disabled={working}
                    onClick={() => runAction(() => setMainProductImage(productId, image.id))}
                    className={SMALL_BUTTON}
                  >
                    Set as main
                  </button>
                )}
                <button
                  type="button"
                  disabled={working}
                  onClick={() => {
                    if (window.confirm("Delete this photo? This can't be undone.")) {
                      runAction(() => deleteProductImage(productId, image.id));
                    }
                  }}
                  className={`${SMALL_BUTTON} text-red-700 dark:text-red-400`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ProductImages;
