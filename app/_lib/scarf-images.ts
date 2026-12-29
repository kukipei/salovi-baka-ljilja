import "server-only";

import { supabase } from "@/app/_lib/supabase";

// Scarf photos are files in the public "scarves" bucket of Supabase Storage.
// The `image` column of the scarves table holds their public URLs.
const bucket = supabase.storage.from("scarves");

// Saves a photo and returns its public URL. Every photo gets a new name, so a
// cached old photo is never shown instead of a new one.
export async function uploadScarfImage(image: File): Promise<string> {
  const path = `${crypto.randomUUID()}.jpg`;
  const { error } = await bucket.upload(path, image);
  if (error) throw error;

  return bucket.getPublicUrl(path).data.publicUrl;
}

// Deletes a photo that isn't needed any more, unless a scarf still uses it.
// Meant for after(): if it fails, the error is only logged, and the file that
// stays behind does no harm.
export async function deleteUnusedScarfImage(url: string | null | undefined) {
  const path = url?.split("/public/scarves/")[1];
  if (!url || !path) return; // no photo, or not a file from the bucket

  const { data } = await supabase
    .from("scarves")
    .select("id")
    .eq("image", url)
    .limit(1)
    .throwOnError();
  if (data.length > 0) return;

  const { error } = await bucket.remove([decodeURIComponent(path)]);
  if (error) throw error;
}
