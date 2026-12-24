import { createClient } from "@/lib/supabase/client";

export type CategoryRecord = {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
};

export type ProductImageRecord = {
  id: string;
  variant_id: string;
  image_url: string;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type ProductVariantRecord = {
  id: string;
  product_id: string;
  color: string;
  stock_quantity: number;
  price: number;
  sku: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  product_images?: ProductImageRecord[];
};

export type ProductRecord = {
  id: string;
  name: string;
  description: string;
  price: number;
  discount: number | null;
  height: number;
  width: number;
  additional_info: string | null;
  category_id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  categories?: { id: string; name: string } | null;
  product_variants?: ProductVariantRecord[];
};

export type NewVariantImageInput = {
  file?: File;
  image_url?: string;
  display_order: number;
};

export type NewVariantInput = {
  color: string;
  stock_quantity: number;
  price: number;
  sku: string;
  images: NewVariantImageInput[];
};

export type NewProductInput = {
  name: string;
  description: string;
  price: number;
  discount: number | null;
  height: number;
  width: number;
  additional_info: string | null;
  category_id: string;
  variants: NewVariantInput[];
};

export const PRODUCT_IMAGES_BUCKET = "product-images";

async function requireAdmin() {
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please sign in to access the admin panel.");
  }

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select("id, role")
    .eq("id", user.id)
    .single();

  if (customerError || !customer || customer.role !== "admin") {
    throw new Error("Access denied. Admin privileges are required.");
  }

  return { supabase, userId: user.id };
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data } = await supabase
    .from("customers")
    .select("role")
    .eq("id", user.id)
    .single();

  return data?.role === "admin";
}

export async function getCategories(): Promise<CategoryRecord[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message || "Failed to load categories.");
  }

  return (data ?? []) as CategoryRecord[];
}

export async function createCategory(name: string): Promise<CategoryRecord> {
  const { supabase } = await requireAdmin();
  const trimmed = name.trim();

  const { data, error } = await supabase
    .from("categories")
    .insert({ name: trimmed })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("A category with this name already exists.");
    }
    throw new Error(error.message || "Failed to create category.");
  }

  return data as CategoryRecord;
}

async function uploadImageToStorage(
  supabase: ReturnType<typeof createClient>,
  file: File,
  sku: string,
): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const safeSku = sku
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-");
  const filePath = `products/${safeSku}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      `Image upload failed (${uploadError.message}). Ensure a public Supabase Storage bucket named "${PRODUCT_IMAGES_BUCKET}" exists with upload permissions for admins, or paste an image URL instead.`,
    );
  }

  const { data } = supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function createProductWithVariants(
  input: NewProductInput,
): Promise<ProductRecord> {
  const { supabase } = await requireAdmin();

  // 1. Upload any file-based images first so failed storage uploads don't leave partial DB rows
  const resolvedVariants: {
    color: string;
    stock_quantity: number;
    price: number;
    sku: string;
    images: { image_url: string; display_order: number }[];
  }[] = [];

  for (const variant of input.variants) {
    const resolvedImages: { image_url: string; display_order: number }[] = [];

    for (const img of variant.images) {
      if (img.file) {
        const publicUrl = await uploadImageToStorage(
          supabase,
          img.file,
          variant.sku,
        );
        resolvedImages.push({
          image_url: publicUrl,
          display_order: img.display_order,
        });
      } else if (img.image_url?.trim()) {
        resolvedImages.push({
          image_url: img.image_url.trim(),
          display_order: img.display_order,
        });
      }
    }

    resolvedVariants.push({
      color: variant.color.trim(),
      stock_quantity: variant.stock_quantity,
      price: variant.price,
      sku: variant.sku.trim(),
      images: resolvedImages,
    });
  }

  // 2. Insert product
  const { data: product, error: productError } = await supabase
    .from("products")
    .insert({
      name: input.name.trim(),
      description: input.description.trim(),
      price: input.price,
      discount: input.discount,
      height: input.height,
      width: input.width,
      additional_info: input.additional_info?.trim() || null,
      category_id: input.category_id,
    })
    .select()
    .single();

  if (productError || !product) {
    throw new Error(productError?.message || "Failed to create product.");
  }

  // 3. Insert variants (rollback product on failure)
  const variantRows = resolvedVariants.map((v) => ({
    product_id: product.id,
    color: v.color,
    stock_quantity: v.stock_quantity,
    price: v.price,
    sku: v.sku,
  }));

  const { data: insertedVariants, error: variantError } = await supabase
    .from("product_variants")
    .insert(variantRows)
    .select();

  if (variantError || !insertedVariants) {
    await supabase.from("products").delete().eq("id", product.id);
    if (variantError?.code === "23505") {
      throw new Error("A variant with one of these SKUs already exists.");
    }
    throw new Error(
      variantError?.message || "Failed to create product variants.",
    );
  }

  // 4. Insert product images mapped by SKU -> variant_id (rollback product on failure)
  const skuToVariantId = new Map<string, string>();
  for (const v of insertedVariants as ProductVariantRecord[]) {
    skuToVariantId.set(v.sku, v.id);
  }

  const imageRows: {
    variant_id: string;
    image_url: string;
    display_order: number;
  }[] = [];

  for (const variant of resolvedVariants) {
    const variantId = skuToVariantId.get(variant.sku);
    if (!variantId) continue;

    for (const img of variant.images) {
      imageRows.push({
        variant_id: variantId,
        image_url: img.image_url,
        display_order: img.display_order,
      });
    }
  }

  if (imageRows.length > 0) {
    const { error: imagesError } = await supabase
      .from("product_images")
      .insert(imageRows);

    if (imagesError) {
      await supabase.from("products").delete().eq("id", product.id);
      throw new Error(
        imagesError.message || "Failed to save product images.",
      );
    }
  }

  return product as ProductRecord;
}

export async function getAdminProducts(): Promise<ProductRecord[]> {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      categories ( id, name ),
      product_variants (
        *,
        product_images ( * )
      )
    `,
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message || "Failed to load products.");
  }

  const products = (data ?? []) as ProductRecord[];
  return products.map((product) => ({
    ...product,
    product_variants: (product.product_variants ?? [])
      .filter((variant) => variant.deleted_at === null)
      .map((variant) => ({
        ...variant,
        product_images: [...(variant.product_images ?? [])].sort(
          (a, b) => a.display_order - b.display_order,
        ),
      })),
  }));
}

export async function softDeleteProduct(productId: string): Promise<void> {
  const { supabase } = await requireAdmin();
  const now = new Date().toISOString();

  const { error } = await supabase
    .from("products")
    .update({
      deleted_at: now,
      updated_at: now,
    })
    .eq("id", productId)
    .is("deleted_at", null);

  if (error) {
    throw new Error(error.message || "Failed to delete product.");
  }
}
