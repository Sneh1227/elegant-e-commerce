import { createClient } from "@/lib/supabase/client";

export const WEBSITE_ASSETS_BUCKET = "website-assets";
export const PRODUCT_IMAGES_BUCKET = "product-images";

const supabase = createClient();

export function getWebsiteAssetUrl(path: string) {
  const { data } = supabase.storage
    .from(WEBSITE_ASSETS_BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}

export function getProductImageUrl(
  storagePath: string | null | undefined,
  bucket: string = PRODUCT_IMAGES_BUCKET,
): string {
  if (!storagePath) {
    return "";
  }

  const trimmed = storagePath.trim();
  if (!trimmed) {
    return "";
  }

  const cleanPath = trimmed.replace(/^\/+/, "");
  const { data } = supabase.storage.from(bucket).getPublicUrl(cleanPath);
  return data.publicUrl;
}
