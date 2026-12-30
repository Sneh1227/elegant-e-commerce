import Image from "next/image";
import Link from "next/link";
import { getWebsiteAssetUrl } from "@/lib/supabase/storage";

export default function Footer() {
  const insta = getWebsiteAssetUrl("footer-section/instagram.png");
  const facebook = getWebsiteAssetUrl("footer-section/facebook.png");
  const youtube = getWebsiteAssetUrl("footer-section/youtube.png");
  return (
    <footer className="mt-auto w-full bg-black text-white">
      <div className="px-4 py-12 sm:px-14 lg:px-22 lg:py-16 xl:px-30">
        {/* Top Row */}
        <div className="flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
          {/* Left logo and description */}
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <Link href="/" className="text-2xl font-bold tracking-tight">
              3legant.
            </Link>
            <span
              className="hidden h-6 w-px bg-neutral-700 sm:block"
              aria-hidden="true"
            />
            <span
              className="h-px w-6 bg-neutral-700 sm:hidden"
              aria-hidden="true"
            />
            <p className="text-sm text-neutral-400">Gift &amp; Decoration store</p>
          </div>

          {/* Navbar */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-col items-center gap-5 text-sm text-neutral-200 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-8 lg:gap-10"
          >
            <Link className="transition-colors hover:text-neutral-400" href="/">
              Home
            </Link>
            <Link
              className="transition-colors hover:text-neutral-400"
              href="#shop"
            >
              Shop
            </Link>
            <Link
              className="transition-colors hover:text-neutral-400"
              href="#product"
            >
              Product
            </Link>
            <Link
              className="transition-colors hover:text-neutral-400"
              href="#blog"
            >
              Blog
            </Link>
            <Link
              className="transition-colors hover:text-neutral-400"
              href="#contact"
            >
              Contact Us
            </Link>
          </nav>
        </div>

        <hr className="my-8 border-neutral-800 sm:my-10" />

        {/* Bottom Row */}
        <div className="flex flex-col-reverse items-center justify-between gap-6 text-center md:flex-row md:text-left">
          {/* Copyright & Legal */}
          <div className="flex flex-col-reverse items-center gap-4 text-xs sm:flex-row sm:flex-wrap sm:justify-center sm:gap-7">
            <p className="text-neutral-400">
              Copyright © 2026 3legant. All rights reserved
            </p>

            <div className="flex items-center gap-6 font-medium text-neutral-200">
              <Link className="transition-colors hover:text-neutral-400" href="/">
                Privacy Policy
              </Link>
              <Link className="transition-colors hover:text-neutral-400" href="/">
                Terms of Use
              </Link>
            </div>
          </div>

          {/* Social */}
          <div className="flex items-center gap-5">
            <Link
              href="#instagram"
              aria-label="Instagram"
              className="opacity-85 transition-opacity hover:opacity-100"
            >
              <Image
                src={insta}
                alt="Instagram"
                unoptimized
                width={22}
                height={22}
                className="size-5 object-contain"
              />
            </Link>
            <Link
              href="#facebook"
              aria-label="Facebook"
              className="opacity-85 transition-opacity hover:opacity-100"
            >
              <Image
                src={facebook}
                alt="Facebook"
                unoptimized
                width={22}
                height={22}
                className="size-5 object-contain"
              />
            </Link>
            <Link
              href="#youtube"
              aria-label="YouTube"
              className="opacity-85 transition-opacity hover:opacity-100"
            >
              <Image
                src={youtube}
                alt="YouTube"
                unoptimized
                width={22}
                height={22}
                className="size-5 object-contain"
              />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
