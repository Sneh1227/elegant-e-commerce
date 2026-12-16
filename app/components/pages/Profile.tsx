"use client";

import { useState, useEffect } from "react";
import { getCustomerDetails } from "@/app/actions/customer";
import { useAuth } from "@/context/AuthContext";
import { toast } from "../../../components/ui/toast";
import { Button } from "@/components/ui/button";
import {
  AtSignIcon,
  Loader2Icon,
  LogOutIcon,
  MailIcon,
  UserIcon,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type CustomerType = {
  id: string;
  name: string;
  username: string;
  email: string;
};

type ProfileProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function CustomerProfile({ open, onOpenChange }: ProfileProps) {
  const [customer, setCustomer] = useState<CustomerType | null>(null);
  const [loading, setLoading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    if (!user) {
      toast.add({
        type: "error",
        title: "Logout failed",
        description: "You are not currently signed in.",
      });
      return;
    }

    try {
      setLoggingOut(true);
      await logout();
      setCustomer(null);
      onOpenChange(false);
      toast.add({
        type: "success",
        title: "Signed out",
        description: "You have been logged out successfully.",
      });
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

  useEffect(() => {
    if (!open) return;

    let active = true;
    const fetchCustomer = async () => {
      setLoading(true);
      try {
        const data = await getCustomerDetails();
        if (active) {
          setCustomer(data);
        }
      } catch (error) {
        if (active) {
          setCustomer(null);
          toast.add({
            type: "error",
            title: "Profile load failed",
            description:
              error instanceof Error
                ? error.message
                : "Unable to load your profile details.",
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchCustomer();
    return () => {
      active = false;
    };
  }, [open]);

  const initials = customer?.name
    ? customer.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
    : "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden">
        <div className="bg-muted/40 border-b px-6 pt-6 pb-2">
          <div className="flex items-center gap-4">
            <div className="flex size-13 shrink-0 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground shadow-xs">
              {initials || <UserIcon className="size-5" />}
            </div>
            <DialogHeader className="gap-1">
              <DialogTitle className="text-xl font-bold tracking-tight">
                {customer ? customer.name : "My Profile"}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {customer
                  ? `${customer.username}`
                  : "View your 3legant account details"}
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>

        <div className="px-6 py-4 space-y-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-2 text-muted-foreground">
              <Loader2Icon className="size-5 animate-spin" />
              <p className="text-sm">Loading profile...</p>
            </div>
          ) : customer ? (
            <div className="divide-y rounded-xl border bg-muted/20">
              <div className="flex items-center gap-3 px-4 py-3">
                <UserIcon className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">Full name</p>
                  <p className="truncate text-sm font-medium text-foreground">
                    {customer.name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 px-4 py-3">
                <AtSignIcon className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">Username</p>
                  <p className="truncate text-sm font-medium text-foreground">
                    {customer.username}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 px-4 py-3">
                <MailIcon className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">Email address</p>
                  <p className="truncate text-sm font-medium text-foreground">
                    {customer.email}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-5 text-center">
              <p className="text-sm text-destructive">
                Unable to load customer details.
              </p>
            </div>
          )}

          {user && (
            <Button
              type="button"
              variant="destructive"
              className="w-full gap-2"
              disabled={loggingOut}
              onClick={handleLogout}
            >
              {loggingOut ? (
                <>
                  <Loader2Icon className="size-4 animate-spin" />
                  Signing out...
                </>
              ) : (
                <>
                  <LogOutIcon className="size-4" />
                  Log out
                </>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
