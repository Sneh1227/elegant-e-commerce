"use client";

import { useAuth } from "@/context/AuthContext";
import { LoaderIcon, LockIcon } from "lucide-react";
import Link from "next/link";
import Signin from "../auth/signin/page";
import Signup from "../auth/signup/page";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";

export default function Profile() {
  const { user, loading, logout } = useAuth();
  console.log(user);
  const router = useRouter();

  const [authDialog, setAuthDialog] = useState<"signin" | "signup" | null>(
    "signin",
  );
  const [loggingOut, setLoggingOut] = useState(false);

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

  return (
    <div className="m-4">
      <div className="mx-4 my-6">
        <h1 className="flex justify-center text-3xl font-semibold">
          My Account
        </h1>
      </div>

      <div className="flex w-full">
        <div className="bg-gray-200 p-4 rounded-2xl w-1/6">
          <div></div>
          <div className="text-2xl items-center mb-5">{user.user_metadata.name}</div>
          <div className="flex flex-col gap-5 text-gray-500">
            <Link href="" className="hover:text-black hover:border-b-2 border-black">Account</Link>
            <Link href="" className="hover:text-black hover:border-b-2 border-black">Address</Link>
            <Link href="" className="hover:text-black hover:border-b-2 border-black">Orders</Link>
            <Link href="" className="hover:text-black hover:border-b-2 border-black">Wishlist</Link>
            <Link href="" className="hover:text-black hover:border-b-2 border-black">Logout</Link>
          </div>
        </div>

        <div className="mx-4 my-8">
          <h1>Account Details</h1>
          <form>
            <FieldGroup></FieldGroup>
          </form>
          <button onClick={handleLogout} disabled={loggingOut}>
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>
    </div>
  );
}
