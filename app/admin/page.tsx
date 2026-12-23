"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  LoaderIcon,
  LockIcon,
  PackagePlusIcon,
  BoxesIcon,
  ShieldAlertIcon,
} from "lucide-react";
import {
  getAdminProducts,
  getCategories,
  isCurrentUserAdmin,
  type CategoryRecord,
  type ProductRecord,
} from "@/app/actions/admin";
import Signin from "@/app/components/pages/auth/signin/page";
import Signup from "@/app/components/pages/auth/signup/page";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import ProductForm from "./ProductForm";
import ProductsList from "./ProductsList";

type AdminTab = "add" | "catalog";

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [checkingRole, setCheckingRole] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [authDialog, setAuthDialog] = useState<"signin" | "signup" | null>(
    "signin",
  );
  const [activeTab, setActiveTab] = useState<AdminTab>("add");

  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      return;
    }

    let active = true;
    const verifyAndLoad = async () => {
      setCheckingRole(true);
      try {
        const admin = await isCurrentUserAdmin();
        if (!active) return;

        setIsAdmin(admin);
        if (admin) {
          setLoadingProducts(true);
          const [cats, prods] = await Promise.all([
            getCategories(),
            getAdminProducts(),
          ]);
          if (active) {
            setCategories(cats);
            setProducts(prods);
          }
        }
      } catch (error) {
        if (active) {
          toast.add({
            type: "error",
            title: "Admin load failed",
            description:
              error instanceof Error
                ? error.message
                : "Unable to load admin data.",
          });
        }
      } finally {
        if (active) {
          setCheckingRole(false);
          setLoadingProducts(false);
        }
      }
    };

    verifyAndLoad();
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const refreshProducts = async () => {
    try {
      setLoadingProducts(true);
      const prods = await getAdminProducts();
      setProducts(prods);
    } catch (error) {
      toast.add({
        type: "error",
        title: "Refresh failed",
        description:
          error instanceof Error ? error.message : "Could not reload products.",
      });
    } finally {
      setLoadingProducts(false);
    }
  };

  if (authLoading || (user && checkingRole)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderIcon className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <LockIcon className="size-5 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold">Admin Sign In Required</h1>
            <p className="text-sm text-muted-foreground">
              Please sign in with an administrator account to manage products.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button type="button" onClick={() => setAuthDialog("signin")}>
              Sign in
            </Button>
            <Button variant="outline" render={<Link href="/" />}>
              Back to Home
            </Button>
          </div>
        </div>

        <Signin
          open={authDialog === "signin"}
          onOpenChange={(open) => {
            if (!open) setAuthDialog(null);
          }}
          onSwitchToSignup={() => setAuthDialog("signup")}
        />
        <Signup
          open={authDialog === "signup"}
          onOpenChange={(open) => {
            if (!open) setAuthDialog(null);
          }}
          onSwitchToSignin={() => setAuthDialog("signin")}
        />
      </>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlertIcon className="size-6" />
        </div>
        <div className="max-w-md space-y-1">
          <h1 className="text-2xl font-semibold">Access Denied</h1>
          <p className="text-sm text-muted-foreground">
            Your account does not have administrator permissions to add or manage
            products.
          </p>
        </div>
        <Button variant="outline" render={<Link href="/" />}>
          Return to Store
        </Button>
      </div>
    );
  }

  return (
    <section className="py-8 sm:py-10">
      <div className="mb-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            if (window.history.length > 1) {
              router.back();
            } else {
              router.push("/");
            }
          }}
          className="gap-1.5"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Back
        </Button>
      </div>

      <div className="mb-8 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Admin Dashboard
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Product Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Upload products, manage color variants, and order product images.
          </p>
        </div>

        <div className="inline-flex rounded-xl border bg-muted/40 p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("add")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
              activeTab === "add"
                ? "bg-white text-neutral-900 shadow-xs"
                : "text-neutral-600 hover:text-neutral-900",
            )}
          >
            <PackagePlusIcon className="size-4" aria-hidden="true" />
            Add Product
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("catalog")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
              activeTab === "catalog"
                ? "bg-white text-neutral-900 shadow-xs"
                : "text-neutral-600 hover:text-neutral-900",
            )}
          >
            <BoxesIcon className="size-4" aria-hidden="true" />
            Products ({products.length})
          </button>
        </div>
      </div>

      {activeTab === "add" ? (
        <ProductForm
          categories={categories}
          onCategoriesChange={setCategories}
          onCreated={() => {
            refreshProducts();
            setActiveTab("catalog");
          }}
        />
      ) : (
        <ProductsList
          products={products}
          loading={loadingProducts}
          onDeleted={refreshProducts}
        />
      )}
    </section>
  );
}
