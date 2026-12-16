// Shrinks a photo IN THE BROWSER before it's uploaded (Step 13b).
// Phone photos are often 4–12 MB; after this they're usually 300–700 KB,
// so uploads are quick on mobile data and the catalogue loads fast.
// Uses the browser's own <canvas>, no library needed.

// The longest side becomes at most this many pixels (plenty for a product page)
const MAX_SIDE = 2000;
// JPEG quality: 0.85 looks the same as the original to the eye, much smaller
const QUALITY = 0.85;

// Returns a JPEG. Throws if the browser can't read the file as a picture.
export async function resizeImage(file: File): Promise<Blob> {
  // imageOrientation "from-image": phone photos store "this is upright" in a
  // hidden tag; this applies it, so photos don't come out sideways
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't resize pictures");

  // White background: JPEG has no transparency, so see-through PNG parts
  // would otherwise turn black
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not make the picture smaller"))),
      "image/jpeg",
      QUALITY,
    );
  });
}
