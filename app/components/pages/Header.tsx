"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HeartIcon,
  LayoutDashboardIcon,
  LoaderIcon,
  MenuIcon,
  SearchIcon,
  ShoppingBagIcon,
  UserCircle,
  XIcon,
} from "lucide-react";
import { Button } from "@base-ui/react";
import Signup from "./auth/signup/page";
import Signin from "./auth/signin/page";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { isCurrentUserAdmin } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "#shop" },
  { label: "Product", href: "#product" },
  { label: "Contact Us", href: "#contact" },
];

export default function Header() {
  const [signupOpen, setSignupOpen] = useState(false);
  const [signinOpen, setSigninOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const { user, loading } = useAuth();
  const pathname = usePathname();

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

  useEffect(() => {
    if (pathname !== "/" || loading || user) return;
    if (sessionStorage.getItem("openSigninAfterLogout") === "1") {
      sessionStorage.removeItem("openSigninAfterLogout");
      const timer = setTimeout(() => {
        setSigninOpen(true);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [pathname, loading, user]);

  return (
    <header className="relative py-3 sm:py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile menu toggle + Brand */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            className="flex size-8 items-center justify-center rounded-md text-neutral-800 transition-colors hover:bg-neutral-100 md:hidden"
          >
            {mobileMenuOpen ? (
              <XIcon className="size-5" aria-hidden="true" />
            ) : (
              <MenuIcon className="size-5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
          >
            3legant.
          </Link>
        </div>

        {/* Center: Desktop nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-sm font-medium text-neutral-500 md:flex lg:gap-10"
        >
          {navLinks.map((item) => (
            <Link
              key={item.label}
              className="transition-colors hover:text-black"
              href={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right: Action icons */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Button
            type="button"
            aria-label="Search"
            className="hidden text-neutral-800 transition-opacity hover:opacity-70 sm:inline-flex"
          >
            <SearchIcon className="size-5 sm:size-6" aria-hidden="true" />
          </Button>

          {loading ? (
            <LoaderIcon
              className="size-5 animate-spin opacity-40 sm:size-6"
              aria-label="Loading account"
            />
          ) : user ? (
            <>
              {isAdmin && (
                <Link
                  href="/admin"
                  aria-label="Admin Panel"
                  title="Admin Panel"
                  className="text-neutral-800 transition-opacity hover:opacity-70"
                >
                  <LayoutDashboardIcon
                    className="size-5 sm:size-6"
                    aria-hidden="true"
                  />
                </Link>
              )}
              <Link
                href="/components/pages/profile"
                aria-label="Open account"
                className="text-neutral-800 transition-opacity hover:opacity-70"
              >
                <UserCircle className="size-5 sm:size-6" aria-hidden="true" />
              </Link>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setSigninOpen(true)}
              aria-label="Sign in"
              className="text-neutral-800 transition-opacity hover:opacity-70"
            >
              <UserCircle className="size-5 sm:size-6" aria-hidden="true" />
            </button>
          )}

          <Button
            type="button"
            aria-label="Shopping bag"
            className="text-neutral-800 transition-opacity hover:opacity-70"
          >
            <ShoppingBagIcon className="size-5 sm:size-6" aria-hidden="true" />
          </Button>

          <Button
            type="button"
            aria-label="Wishlist"
            className="hidden text-neutral-800 transition-opacity hover:opacity-70 sm:inline-flex"
          >
            <HeartIcon className="size-5 sm:size-6" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out md:hidden",
          mobileMenuOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <nav
            aria-label="Mobile navigation"
            className="mt-3 flex flex-col gap-1 rounded-xl border bg-background p-3 shadow-sm"
          >
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-black"
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-2 flex items-center gap-4 border-t px-3 pt-3 sm:hidden">
              <button
                type="button"
                aria-label="Search"
                className="inline-flex items-center gap-2 text-sm text-neutral-700 hover:text-black"
              >
                <SearchIcon className="size-4" aria-hidden="true" />
                <span>Search</span>
              </button>
              <button
                type="button"
                aria-label="Wishlist"
                className="inline-flex items-center gap-2 text-sm text-neutral-700 hover:text-black"
              >
                <HeartIcon className="size-4" aria-hidden="true" />
                <span>Wishlist</span>
              </button>
            </div>
          </nav>
        </div>
      </div>

      <Signup
        open={signupOpen}
        onOpenChange={setSignupOpen}
        onSwitchToSignin={() => {
          setSignupOpen(false);
          setSigninOpen(true);
        }}
      />
      <Signin
        open={signinOpen}
        onOpenChange={setSigninOpen}
        onSwitchToSignup={() => {
          setSigninOpen(false);
          setSignupOpen(true);
        }}
      />
    </header>
  );
}
