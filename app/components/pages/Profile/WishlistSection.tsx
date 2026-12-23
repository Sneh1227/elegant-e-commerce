"use client";

import Link from "next/link";
import { HeartIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function WishlistSection() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-neutral-900">Your Wishlist</h2>

      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/60 px-6 py-12 text-center">
        <div className="flex size-11 items-center justify-center rounded-full bg-neutral-200/70 text-neutral-600">
          <HeartIcon className="size-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-medium text-neutral-900">
            Your wishlist is empty
          </p>
          <p className="text-sm text-neutral-500">
            Save your favorite items here to easily find and purchase them later.
          </p>
        </div>
        <Button render={<Link href="/#product" />} className="mt-1">
          Browse Products
        </Button>
      </div>
    </div>
  );
}
