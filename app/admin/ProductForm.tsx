"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ImagePlusIcon,
  Link2Icon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import {
  createCategory,
  createProductWithVariants,
  type CategoryRecord,
} from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { getProductImageUrl } from "@/lib/supabase/storage";
import { cn } from "@/lib/utils";

type DraftImage = {
  localId: string;
  file?: File;
  storage_path?: string;
  previewUrl: string;
  isObjectUrl: boolean;
};

type DraftVariant = {
  localId: string;
  color: string;
  sku: string;
  price: string;
  stock_quantity: string;
  imageUrlInput: string;
  images: DraftImage[];
};

type ProductFormValues = {
  name: string;
  category_id: string;
  price: string;
  discount: string;
  height: string;
  width: string;
  description: string;
  additional_info: string;
};

type VariantError = {
  color?: string;
  sku?: string;
  price?: string;
  stock_quantity?: string;
  images?: string;
};

type FormErrors = {
  name?: string;
  category_id?: string;
  price?: string;
  discount?: string;
  height?: string;
  width?: string;
  description?: string;
  variants?: Record<string, VariantError>;
};

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const createEmptyVariant = (defaultPrice = ""): DraftVariant => ({
  localId: crypto.randomUUID(),
  color: "",
  sku: "",
  price: defaultPrice,
  stock_quantity: "0",
  imageUrlInput: "",
  images: [],
});

const emptyProductValues: ProductFormValues = {
  name: "",
  category_id: "",
  price: "",
  discount: "",
  height: "",
  width: "",
  description: "",
  additional_info: "",
};

const controlClassName =
  "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 md:text-sm";

export default function ProductForm({
  categories,
  onCategoriesChange,
  onCreated,
}: {
  categories: CategoryRecord[];
  onCategoriesChange: (categories: CategoryRecord[]) => void;
  onCreated: () => void;
}) {
  const [product, setProduct] = useState<ProductFormValues>(() => ({
    ...emptyProductValues,
    category_id: categories[0]?.id ?? "",
  }));
  const [variants, setVariants] = useState<DraftVariant[]>(() => [
    createEmptyVariant(),
  ]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  const objectUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const trackedUrls = objectUrlsRef.current;
    return () => {
      trackedUrls.forEach((url) => URL.revokeObjectURL(url));
      trackedUrls.clear();
    };
  }, []);

  const selectedCategoryId = product.category_id || categories[0]?.id || "";

  const revokeImagePreview = (img: DraftImage) => {
    if (img.isObjectUrl) {
      URL.revokeObjectURL(img.previewUrl);
      objectUrlsRef.current.delete(img.previewUrl);
    }
  };

  const resetForm = () => {
    variants.forEach((variant) => variant.images.forEach(revokeImagePreview));
    setProduct({
      ...emptyProductValues,
      category_id: categories[0]?.id ?? "",
    });
    setVariants([createEmptyVariant()]);
    setErrors({});
  };

  const updateVariantField = (
    localId: string,
    field: keyof Omit<DraftVariant, "localId" | "images">,
    value: string,
  ) => {
    setVariants((prev) =>
      prev.map((v) => (v.localId === localId ? { ...v, [field]: value } : v)),
    );
    setErrors((prev) => {
      if (!prev.variants?.[localId]) return prev;
      return {
        ...prev,
        variants: {
          ...prev.variants,
          [localId]: {
            ...prev.variants[localId],
            [field]: undefined,
          },
        },
      };
    });
  };

  const handleAddFiles = (localId: string, fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const added: DraftImage[] = [];
    for (const file of Array.from(fileList)) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        toast.add({
          type: "error",
          title: "Unsupported image format",
          description: `"${file.name}" must be JPEG, PNG, WebP, or AVIF.`,
        });
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        toast.add({
          type: "error",
          title: "File too large",
          description: `"${file.name}" exceeds the 5 MB size limit.`,
        });
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      objectUrlsRef.current.add(previewUrl);
      added.push({
        localId: crypto.randomUUID(),
        file,
        previewUrl,
        isObjectUrl: true,
      });
    }

    if (added.length === 0) return;

    setVariants((prev) =>
      prev.map((v) =>
        v.localId === localId ? { ...v, images: [...v.images, ...added] } : v,
      ),
    );
    setErrors((prev) => {
      if (!prev.variants?.[localId]?.images) return prev;
      return {
        ...prev,
        variants: {
          ...prev.variants,
          [localId]: { ...prev.variants[localId], images: undefined },
        },
      };
    });
  };

  const handleAddImageUrl = (localId: string) => {
    const target = variants.find((v) => v.localId === localId);
    if (!target) return;

    const trimmed = target.imageUrlInput.trim();
    if (!trimmed) return;

    if (!/^https?:\/\/.+|^\/.+|^[^\s]+$/.test(trimmed)) {
      toast.add({
        type: "error",
        title: "Invalid image path or URL",
        description:
          "Enter a valid http(s) URL, root-relative path, or storage path.",
      });
      return;
    }

    const added: DraftImage = {
      localId: crypto.randomUUID(),
      storage_path: trimmed,
      previewUrl: getProductImageUrl(trimmed),
      isObjectUrl: false,
    };

    setVariants((prev) =>
      prev.map((v) =>
        v.localId === localId
          ? { ...v, imageUrlInput: "", images: [...v.images, added] }
          : v,
      ),
    );
  };

  const handleRemoveImage = (variantLocalId: string, imageLocalId: string) => {
    setVariants((prev) =>
      prev.map((v) => {
        if (v.localId !== variantLocalId) return v;
        const targetImg = v.images.find((i) => i.localId === imageLocalId);
        if (targetImg) revokeImagePreview(targetImg);
        return {
          ...v,
          images: v.images.filter((i) => i.localId !== imageLocalId),
        };
      }),
    );
  };

  const handleMoveImage = (
    variantLocalId: string,
    index: number,
    direction: -1 | 1,
  ) => {
    setVariants((prev) =>
      prev.map((v) => {
        if (v.localId !== variantLocalId) return v;
        const nextIndex = index + direction;
        if (nextIndex < 0 || nextIndex >= v.images.length) return v;
        const copy = [...v.images];
        const [moved] = copy.splice(index, 1);
        copy.splice(nextIndex, 0, moved);
        return { ...v, images: copy };
      }),
    );
  };

  const handleRemoveVariant = (localId: string) => {
    if (variants.length <= 1) return;
    const target = variants.find((v) => v.localId === localId);
    target?.images.forEach(revokeImagePreview);
    setVariants((prev) => prev.filter((v) => v.localId !== localId));
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (product.name.trim().length < 2) {
      nextErrors.name = "Product name must be at least 2 characters.";
    }
    if (!selectedCategoryId) {
      nextErrors.category_id = "Please select a category.";
    }

    const basePrice = Number(product.price);
    if (!product.price.trim() || Number.isNaN(basePrice) || basePrice < 0) {
      nextErrors.price = "Enter a valid non-negative price.";
    }

    if (product.discount.trim()) {
      const discountVal = Number(product.discount);
      if (Number.isNaN(discountVal) || discountVal < 0) {
        nextErrors.discount = "Discount must be 0 or greater.";
      } else if (!Number.isNaN(basePrice) && discountVal > basePrice) {
        nextErrors.discount = "Discount cannot exceed the product price.";
      }
    }

    const heightVal = Number(product.height);
    if (!product.height.trim() || Number.isNaN(heightVal) || heightVal <= 0) {
      nextErrors.height = "Enter a valid height greater than 0.";
    }

    const widthVal = Number(product.width);
    if (!product.width.trim() || Number.isNaN(widthVal) || widthVal <= 0) {
      nextErrors.width = "Enter a valid width greater than 0.";
    }

    if (product.description.trim().length < 10) {
      nextErrors.description = "Description must be at least 10 characters.";
    }

    const variantErrors: Record<string, VariantError> = {};
    const seenSkus = new Set<string>();

    for (const v of variants) {
      const vErr: VariantError = {};
      if (!v.color.trim()) {
        vErr.color = "Color is required.";
      }

      const normalizedSku = v.sku.trim().toUpperCase();
      if (!normalizedSku) {
        vErr.sku = "SKU is required.";
      } else if (seenSkus.has(normalizedSku)) {
        vErr.sku = "SKU must be unique across variants.";
      } else {
        seenSkus.add(normalizedSku);
      }

      const variantPrice = Number(v.price);
      if (!v.price.trim() || Number.isNaN(variantPrice) || variantPrice < 0) {
        vErr.price = "Enter a valid non-negative price.";
      }

      const stockVal = Number(v.stock_quantity);
      if (
        v.stock_quantity.trim() === "" ||
        Number.isNaN(stockVal) ||
        !Number.isInteger(stockVal) ||
        stockVal < 0
      ) {
        vErr.stock_quantity = "Enter a whole number 0 or greater.";
      }

      if (v.images.length === 0) {
        vErr.images = "Upload or add at least 1 image for this variant.";
      }

      if (Object.keys(vErr).length > 0) {
        variantErrors[v.localId] = vErr;
      }
    }

    if (Object.keys(variantErrors).length > 0) {
      nextErrors.variants = variantErrors;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validate()) {
      toast.add({
        type: "error",
        title: "Check form fields",
        description: "Please fix the highlighted fields before publishing.",
      });
      return;
    }

    try {
      setSubmitting(true);
      await createProductWithVariants({
        name: product.name,
        category_id: selectedCategoryId,
        price: Number(product.price),
        discount: product.discount.trim() ? Number(product.discount) : null,
        height: Number(product.height),
        width: Number(product.width),
        description: product.description,
        additional_info: product.additional_info.trim() || null,
        variants: variants.map((v) => ({
          color: v.color,
          sku: v.sku,
          price: Number(v.price),
          stock_quantity: Number(v.stock_quantity),
          images: v.images.map((img, index) => ({
            file: img.file,
            storage_path: img.storage_path,
            display_order: index,
          })),
        })),
      });

      toast.add({
        type: "success",
        title: "Product uploaded",
        description: `"${product.name.trim()}" and its variants are now saved.`,
      });
      resetForm();
      onCreated();
    } catch (error) {
      toast.add({
        type: "error",
        title: "Upload failed",
        description:
          error instanceof Error
            ? error.message
            : "Unable to save product to the database.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newCategoryName.trim().length < 2) {
      toast.add({
        type: "error",
        title: "Invalid category",
        description: "Category name must be at least 2 characters.",
      });
      return;
    }

    try {
      setCreatingCategory(true);
      const created = await createCategory(newCategoryName);
      const updated = [...categories, created].sort((a, b) =>
        a.name.localeCompare(b.name),
      );
      onCategoriesChange(updated);
      setProduct((prev) => ({ ...prev, category_id: created.id }));
      setErrors((prev) => ({ ...prev, category_id: undefined }));
      setNewCategoryName("");
      setCategoryDialogOpen(false);
      toast.add({
        type: "success",
        title: "Category added",
        description: `"${created.name}" is now available.`,
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Category creation failed",
        description:
          error instanceof Error ? error.message : "Unable to add category.",
      });
    } finally {
      setCreatingCategory(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Product Details */}
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-lg">Product Information</CardTitle>
            <CardDescription>
              Core product attributes stored in the <code>products</code> table.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-2">
            <FieldGroup className="gap-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field className="gap-1.5">
                  <FieldLabel htmlFor="prod-name">Product Name *</FieldLabel>
                  <Input
                    id="prod-name"
                    value={product.name}
                    onChange={(e) => {
                      setProduct((p) => ({ ...p, name: e.target.value }));
                      setErrors((err) => ({ ...err, name: undefined }));
                    }}
                    placeholder="e.g. Loveseat Sofa"
                    maxLength={120}
                    className="h-10"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500">{errors.name}</p>
                  )}
                </Field>

                <Field className="gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <FieldLabel htmlFor="prod-category" className="w-auto">
                      Category *
                    </FieldLabel>
                    <button
                      type="button"
                      onClick={() => setCategoryDialogOpen(true)}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-neutral-600 underline-offset-4 hover:text-neutral-900 hover:underline"
                    >
                      <PlusIcon className="size-3" aria-hidden="true" />
                      New Category
                    </button>
                  </div>
                  <select
                    id="prod-category"
                    value={selectedCategoryId}
                    onChange={(e) => {
                      setProduct((p) => ({
                        ...p,
                        category_id: e.target.value,
                      }));
                      setErrors((err) => ({ ...err, category_id: undefined }));
                    }}
                    className={cn(controlClassName, "h-10 bg-background")}
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories found</option>
                    ) : (
                      categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))
                    )}
                  </select>
                  {errors.category_id && (
                    <p className="text-xs text-red-500">{errors.category_id}</p>
                  )}
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <Field className="gap-1.5">
                  <FieldLabel htmlFor="prod-price">Base Price *</FieldLabel>
                  <Input
                    id="prod-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={product.price}
                    onChange={(e) => {
                      setProduct((p) => ({ ...p, price: e.target.value }));
                      setErrors((err) => ({ ...err, price: undefined }));
                    }}
                    placeholder="199.00"
                    className="h-10"
                  />
                  {errors.price && (
                    <p className="text-xs text-red-500">{errors.price}</p>
                  )}
                </Field>

                <Field className="gap-1.5">
                  <FieldLabel htmlFor="prod-discount">
                    Discount (Optional)
                  </FieldLabel>
                  <Input
                    id="prod-discount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={product.discount}
                    onChange={(e) => {
                      setProduct((p) => ({ ...p, discount: e.target.value }));
                      setErrors((err) => ({ ...err, discount: undefined }));
                    }}
                    placeholder="0.00"
                    className="h-10"
                  />
                  {errors.discount && (
                    <p className="text-xs text-red-500">{errors.discount}</p>
                  )}
                </Field>

                <Field className="gap-1.5">
                  <FieldLabel htmlFor="prod-height">Height *</FieldLabel>
                  <Input
                    id="prod-height"
                    type="number"
                    min="0"
                    step="0.01"
                    value={product.height}
                    onChange={(e) => {
                      setProduct((p) => ({ ...p, height: e.target.value }));
                      setErrors((err) => ({ ...err, height: undefined }));
                    }}
                    placeholder="32.50"
                    className="h-10"
                  />
                  {errors.height && (
                    <p className="text-xs text-red-500">{errors.height}</p>
                  )}
                </Field>

                <Field className="gap-1.5">
                  <FieldLabel htmlFor="prod-width">Width *</FieldLabel>
                  <Input
                    id="prod-width"
                    type="number"
                    min="0"
                    step="0.01"
                    value={product.width}
                    onChange={(e) => {
                      setProduct((p) => ({ ...p, width: e.target.value }));
                      setErrors((err) => ({ ...err, width: undefined }));
                    }}
                    placeholder="54.00"
                    className="h-10"
                  />
                  {errors.width && (
                    <p className="text-xs text-red-500">{errors.width}</p>
                  )}
                </Field>
              </div>

              <Field className="gap-1.5">
                <FieldLabel htmlFor="prod-description">Description *</FieldLabel>
                <textarea
                  id="prod-description"
                  rows={3}
                  value={product.description}
                  onChange={(e) => {
                    setProduct((p) => ({ ...p, description: e.target.value }));
                    setErrors((err) => ({ ...err, description: undefined }));
                  }}
                  placeholder="Describe the materials, build quality, and design..."
                  className={controlClassName}
                />
                {errors.description && (
                  <p className="text-xs text-red-500">{errors.description}</p>
                )}
              </Field>

              <Field className="gap-1.5">
                <FieldLabel htmlFor="prod-additional">
                  Additional Info (Optional)
                </FieldLabel>
                <textarea
                  id="prod-additional"
                  rows={2}
                  value={product.additional_info}
                  onChange={(e) =>
                    setProduct((p) => ({
                      ...p,
                      additional_info: e.target.value,
                    }))
                  }
                  placeholder="Care instructions, packaging details, warranty..."
                  className={controlClassName}
                />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        {/* Variants & Images */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 pb-4">
            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="font-heading text-lg leading-snug font-medium">
                Product Variants &amp; Images
              </h2>
              <p className="text-sm text-muted-foreground">
                Add color variants (<code>product_variants</code>) and upload or
                link images per variant (<code>product_images</code>).
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setVariants((prev) => [
                  ...prev,
                  createEmptyVariant(product.price),
                ])
              }
              className="shrink-0 gap-1.5"
            >
              <PlusIcon className="size-4" aria-hidden="true" />
              Add Variant
            </Button>
          </div>

          <CardContent className="space-y-6 pt-2">
            {variants.map((variant, variantIndex) => {
              const vErrors = errors.variants?.[variant.localId] ?? {};
              return (
                <div
                  key={variant.localId}
                  className="space-y-5 rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white">
                      Variant #{variantIndex + 1}
                    </span>

                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(variant.localId)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                      >
                        <Trash2Icon className="size-3.5" aria-hidden="true" />
                        Remove Variant
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Field className="gap-1.5">
                      <FieldLabel htmlFor={`color-${variant.localId}`}>
                        Color *
                      </FieldLabel>
                      <Input
                        id={`color-${variant.localId}`}
                        value={variant.color}
                        onChange={(e) =>
                          updateVariantField(
                            variant.localId,
                            "color",
                            e.target.value,
                          )
                        }
                        placeholder="e.g. Black"
                        maxLength={50}
                        className="h-10 bg-white"
                      />
                      {vErrors.color && (
                        <p className="text-xs text-red-500">{vErrors.color}</p>
                      )}
                    </Field>

                    <Field className="gap-1.5">
                      <FieldLabel htmlFor={`sku-${variant.localId}`}>
                        SKU *
                      </FieldLabel>
                      <Input
                        id={`sku-${variant.localId}`}
                        value={variant.sku}
                        onChange={(e) =>
                          updateVariantField(
                            variant.localId,
                            "sku",
                            e.target.value,
                          )
                        }
                        placeholder="e.g. SOFA-BLK-001"
                        maxLength={60}
                        className="h-10 bg-white"
                      />
                      {vErrors.sku && (
                        <p className="text-xs text-red-500">{vErrors.sku}</p>
                      )}
                    </Field>

                    <Field className="gap-1.5">
                      <FieldLabel htmlFor={`vprice-${variant.localId}`}>
                        Variant Price *
                      </FieldLabel>
                      <Input
                        id={`vprice-${variant.localId}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={variant.price}
                        onChange={(e) =>
                          updateVariantField(
                            variant.localId,
                            "price",
                            e.target.value,
                          )
                        }
                        placeholder={product.price || "199.00"}
                        className="h-10 bg-white"
                      />
                      {vErrors.price && (
                        <p className="text-xs text-red-500">{vErrors.price}</p>
                      )}
                    </Field>

                    <Field className="gap-1.5">
                      <FieldLabel htmlFor={`stock-${variant.localId}`}>
                        Stock Quantity *
                      </FieldLabel>
                      <Input
                        id={`stock-${variant.localId}`}
                        type="number"
                        min="0"
                        step="1"
                        value={variant.stock_quantity}
                        onChange={(e) =>
                          updateVariantField(
                            variant.localId,
                            "stock_quantity",
                            e.target.value,
                          )
                        }
                        placeholder="10"
                        className="h-10 bg-white"
                      />
                      {vErrors.stock_quantity && (
                        <p className="text-xs text-red-500">
                          {vErrors.stock_quantity}
                        </p>
                      )}
                    </Field>
                  </div>

                  {/* Variant Images */}
                  <div className="space-y-3 border-t border-neutral-200 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-neutral-900">
                          Variant Images *
                        </p>
                        <FieldDescription className="text-xs">
                          Upload files to the <code>product-images</code>{" "}
                          bucket or paste image URLs. Order arrows set{" "}
                          <code>display_order</code>.
                        </FieldDescription>
                      </div>

                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-xs transition-colors hover:bg-neutral-100">
                        <ImagePlusIcon className="size-4" aria-hidden="true" />
                        <span>Upload Files</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          multiple
                          className="sr-only"
                          onChange={(e) => {
                            handleAddFiles(variant.localId, e.target.files);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>

                    {/* Optional storage path or URL adder */}
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <div className="flex h-9 flex-1 items-center gap-2 rounded-lg border border-input bg-white px-2.5 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
                        <Link2Icon
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={variant.imageUrlInput}
                          onChange={(e) =>
                            updateVariantField(
                              variant.localId,
                              "imageUrlInput",
                              e.target.value,
                            )
                          }
                          placeholder="Or paste storage path or image URL"
                          className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddImageUrl(variant.localId)}
                        className="h-9 shrink-0"
                      >
                        Add Path / URL
                      </Button>
                    </div>

                    {vErrors.images && (
                      <p className="text-xs text-red-500">{vErrors.images}</p>
                    )}

                    {variant.images.length > 0 && (
                      <div className="flex flex-wrap gap-3">
                        {variant.images.map((img, imgIndex) => (
                          <div
                            key={img.localId}
                            className="w-32 shrink-0 overflow-hidden rounded-lg border bg-white p-2"
                          >
                            <div className="relative h-28 w-28 overflow-hidden rounded-md bg-neutral-100">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={img.previewUrl}
                                alt={`${variant.color || "Variant"} preview ${imgIndex + 1}`}
                                className="absolute inset-0 h-full w-full object-contain p-1"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveImage(
                                    variant.localId,
                                    img.localId,
                                  )
                                }
                                aria-label="Remove image"
                                className="absolute right-1 top-1 z-10 flex size-6 items-center justify-center rounded-full bg-black/75 text-white transition-colors hover:bg-black"
                              >
                                <XIcon className="size-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="mt-2 flex items-center justify-between gap-1 text-[11px] text-neutral-600">
                              <span className="font-medium">
                                Order: {imgIndex}
                              </span>
                              <div className="flex items-center gap-0.5">
                                <button
                                  type="button"
                                  disabled={imgIndex === 0}
                                  onClick={() =>
                                    handleMoveImage(
                                      variant.localId,
                                      imgIndex,
                                      -1,
                                    )
                                  }
                                  aria-label="Move image left"
                                  className="rounded p-0.5 hover:bg-neutral-100 disabled:opacity-30"
                                >
                                  <ArrowLeftIcon className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={
                                    imgIndex === variant.images.length - 1
                                  }
                                  onClick={() =>
                                    handleMoveImage(
                                      variant.localId,
                                      imgIndex,
                                      1,
                                    )
                                  }
                                  aria-label="Move image right"
                                  className="rounded p-0.5 hover:bg-neutral-100 disabled:opacity-30"
                                >
                                  <ArrowRightIcon className="size-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={resetForm}
            disabled={submitting}
          >
            Reset Form
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Uploading Product..." : "Publish Product"}
          </Button>
        </div>
      </form>

      {/* Quick Create Category Dialog */}
      <Dialog
        open={categoryDialogOpen}
        onOpenChange={(open) => {
          if (!creatingCategory) setCategoryDialogOpen(open);
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
            <DialogDescription>
              Create a new category in <code>public.categories</code>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCategory} className="space-y-4">
            <Field className="gap-1.5">
              <FieldLabel htmlFor="new-category-name">Category Name</FieldLabel>
              <Input
                id="new-category-name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="e.g. Lighting"
                maxLength={60}
                autoFocus
              />
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={creatingCategory}
                onClick={() => setCategoryDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creatingCategory}>
                {creatingCategory ? "Adding..." : "Add Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
