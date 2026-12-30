"use client";

import { useState } from "react";
import {
  ImageIcon,
  Loader2Icon,
  PackageIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react";
import { softDeleteProduct, type ProductRecord } from "@/app/actions/admin";
import { getProductImageUrl } from "@/lib/supabase/storage";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";

export default function ProductsList({
  products,
  loading,
  onDeleted,
}: {
  products: ProductRecord[];
  loading: boolean;
  onDeleted: () => void;
}) {
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ProductRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const normalizedQuery = search.trim().toLowerCase();
  const filtered = products.filter((item) => {
    if (!normalizedQuery) return true;
    const inName = item.name.toLowerCase().includes(normalizedQuery);
    const inCategory =
      item.categories?.name.toLowerCase().includes(normalizedQuery) ?? false;
    const inSku =
      item.product_variants?.some((v) =>
        v.sku.toLowerCase().includes(normalizedQuery),
      ) ?? false;
    return inName || inCategory || inSku;
  });

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await softDeleteProduct(deleteTarget.id);
      toast.add({
        type: "success",
        title: "Product removed",
        description: `"${deleteTarget.name}" has been deleted.`,
      });
      setDeleteTarget(null);
      onDeleted();
    } catch (error) {
      toast.add({
        type: "error",
        title: "Delete failed",
        description:
          error instanceof Error ? error.message : "Unable to delete product.",
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2Icon className="size-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filtered.length} of {products.length} active products
        </p>
        <div className="flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-white px-2.5 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 sm:max-w-xs">
          <SearchIcon
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU, category..."
            className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/60 px-6 py-14 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-neutral-200/70 text-neutral-600">
            <PackageIcon className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-medium text-neutral-900">
              No products found
            </p>
            <p className="text-sm text-neutral-500">
              {products.length === 0
                ? "Switch to the Add Product tab to upload your first product."
                : "Try a different search keyword."}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((item) => {
            const firstImagePath =
              item.product_variants?.[0]?.product_images?.[0]?.storage_path;
            const firstImage = getProductImageUrl(firstImagePath);
            const totalStock = (item.product_variants ?? []).reduce(
              (sum, v) => sum + v.stock_quantity,
              0,
            );

            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border bg-white p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row">
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-neutral-100">
                    {firstImage ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={firstImage}
                        alt={item.name}
                        className="absolute inset-0 h-full w-full object-contain p-1"
                      />
                    ) : (
                      <ImageIcon
                        className="size-6 text-neutral-400"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-neutral-900">
                        {item.name}
                      </h3>
                      {item.categories?.name && (
                        <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700">
                          {item.categories.name}
                        </span>
                      )}
                    </div>

                    <p className="line-clamp-2 max-w-2xl text-sm text-neutral-600">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
                      <span>
                        Price:{" "}
                        <strong className="text-neutral-900">
                          ${Number(item.price).toFixed(2)}
                        </strong>
                      </span>
                      {item.discount !== null && item.discount > 0 && (
                        <span>
                          Discount: ${Number(item.discount).toFixed(2)}
                        </span>
                      )}
                      <span>
                        Size: {item.width} × {item.height}
                      </span>
                      <span>Total Stock: {totalStock}</span>
                    </div>

                    {(item.product_variants?.length ?? 0) > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {item.product_variants?.map((variant) => (
                          <span
                            key={variant.id}
                            className="inline-flex items-center gap-1.5 rounded-md border bg-neutral-50 px-2 py-1 text-xs text-neutral-700"
                          >
                            <span className="font-medium">{variant.color}</span>
                            <span className="text-neutral-400">·</span>
                            <span>{variant.sku}</span>
                            <span className="text-neutral-400">·</span>
                            <span>${Number(variant.price).toFixed(2)}</span>
                            <span className="text-neutral-400">·</span>
                            <span>Qty: {variant.stock_quantity}</span>
                            <span className="text-neutral-400">·</span>
                            <span>
                              {variant.product_images?.length ?? 0} img
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteTarget(item)}
                  className="shrink-0 gap-1.5 self-start"
                >
                  <Trash2Icon className="size-3.5" aria-hidden="true" />
                  Delete
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete product?</DialogTitle>
            <DialogDescription>
              This will remove{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.name}
              </span>{" "}
              from active products.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
