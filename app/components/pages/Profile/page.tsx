"use client";

import { useAuth } from "@/context/AuthContext";
import { LoaderIcon, LockIcon, LogOutIcon, UserIcon } from "lucide-react";
import Link from "next/link";
import Signin from "../auth/signin/page";
import Signup from "../auth/signup/page";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { isCurrentUserAdmin } from "@/app/actions/admin";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import AccountDetails from "./AccountDetails";
import AddressSection from "./AddressSection";
import OrdersSection from "./OrdersSection";
import PasswordSection from "./PasswordSection";
import WishlistSection from "./WishlistSection";

type ProfileTab = "account" | "password" | "address" | "orders" | "wishlist";

const tabs: { id: ProfileTab; label: string }[] = [
  { id: "account", label: "Account" },
  { id: "password", label: "Password" },
  { id: "address", label: "Address" },
  { id: "orders", label: "Orders" },
  { id: "wishlist", label: "Wishlist" },
];

export default function Profile() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [authDialog, setAuthDialog] = useState<"signin" | "signup" | null>(
    "signin",
  );
  const [activeTab, setActiveTab] = useState<ProfileTab>("account");
  const [isAdmin, setIsAdmin] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    isCurrentUserAdmin()
      .then((admin) => {
        if (active) setIsAdmin(admin);
      })
      .catch(() => {
        if (active) setIsAdmin(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderIcon className="size-8 animate-spin" />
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
            <h1 className="text-2xl font-semibold">Sign in required</h1>
            <p className="text-sm text-muted-foreground">
              Please sign in to access your account page.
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
            if (!open) {
              setAuthDialog(null);
            }
          }}
          onSwitchToSignup={() => setAuthDialog("signup")}
        />

        <Signup
          open={authDialog === "signup"}
          onOpenChange={(open) => {
            if (!open) {
              setAuthDialog(null);
            }
          }}
          onSwitchToSignin={() => setAuthDialog("signin")}
        />
      </>
    );
  }

  // Logout
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await logout();

      setLogoutDialogOpen(false);
      toast.add({
        type: "success",
        title: "Signed out",
        description: "You have been logged out successfully.",
      });
      router.replace("/");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to log out. Please try again.";

      toast.add({
        type: "error",
        title: "Logout failed",
        description: message,
      });
    } finally {
      setLoggingOut(false);
    }
  };

  const displayName =
    (user.user_metadata?.name as string) ||
    (user.user_metadata?.username as string) ||
    user.email ||
    "My Account";

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <section className="py-8 sm:py-12">
      <div className="mb-8 text-center sm:mb-12">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          My Account
        </h1>
      </div>

      <div className="flex flex-col gap-8 md:flex-row lg:gap-12">
        {/* Static Left Sidebar */}
        <aside className="w-full shrink-0 self-start rounded-2xl bg-[#F3F5F7] p-6 md:w-64 lg:w-72">
          <div className="mb-6 flex flex-col items-center gap-3 text-center">
            <div className="flex size-18 items-center justify-center rounded-full bg-neutral-900 text-lg font-semibold text-white">
              {initials || <UserIcon className="size-7" aria-hidden="true" />}
            </div>
            <p className="text-lg font-semibold text-neutral-900">
              {displayName}
            </p>
          </div>

          <nav
            aria-label="Account sections"
            className="flex flex-wrap justify-center gap-x-5 gap-y-2 md:flex-col md:items-stretch md:gap-2"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "border-b-2 py-2 text-left text-sm font-medium transition-colors md:w-full",
                    isActive
                      ? "border-neutral-900 font-semibold text-neutral-900"
                      : "border-transparent text-neutral-500 hover:border-neutral-300 hover:text-neutral-900",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}

            {isAdmin && (
              <Link
                href="/admin"
                className="border-b-2 border-transparent py-2 text-left text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-900 hover:text-neutral-900 md:w-full"
              >
                Admin Panel
              </Link>
            )}

            <button
              type="button"
              onClick={() => setLogoutDialogOpen(true)}
              className="border-b-2 border-transparent py-2 text-left text-sm font-medium text-neutral-500 transition-colors hover:border-red-500 hover:text-red-600 md:w-full"
            >
              Log Out
            </button>
          </nav>
        </aside>

        {/* Dynamic Right Content */}
        <div className="min-w-0 ml-8 flex-1">
          {activeTab === "account" && <AccountDetails user={user} />}
          {activeTab === "password" && <PasswordSection />}
          {activeTab === "address" && <AddressSection />}
          {activeTab === "orders" && <OrdersSection />}
          {activeTab === "wishlist" && <WishlistSection />}
        </div>
      </div>

      {/* Logout Confirmation Popup */}
      <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <div className="mb-1 flex size-10 items-center justify-center rounded-full bg-red-50 text-red-600">
              <LogOutIcon className="size-5" aria-hidden="true" />
            </div>
            <DialogTitle className="text-lg font-semibold">
              Log out of your account?
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to log out? You will need to sign in again
              to access your orders and account details.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              disabled={loggingOut}
              onClick={() => setLogoutDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={loggingOut}
              onClick={handleLogout}
            >
              {loggingOut ? "Logging out..." : "Log out"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
