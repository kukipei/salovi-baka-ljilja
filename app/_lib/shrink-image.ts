const MAX_SIDE = 2000; // px

// Runs in the browser, before a photo is uploaded. Phone photos are several MB:
// smaller ones upload faster and fit the server action limit (next.config.ts).
// Saving the photo again also drops its hidden data, such as the GPS location
// where it was taken, because the uploaded photos are public.
// Throws if the browser can't open the file as an image.
export async function shrinkImage(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const width = Math.round(image.width * scale);
  const height = Math.round(image.height * scale);

  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "white"; // JPEG has no transparency
  context.fillRect(0, 0, width, height);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);

  return canvas.convertToBlob({ type: "image/jpeg", quality: 0.85 });
}
