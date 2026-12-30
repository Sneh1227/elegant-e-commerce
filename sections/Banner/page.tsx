"use client";

import { MoveRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getWebsiteAssetUrl } from "@/lib/supabase/storage";

const Banner = () => {
  const living_room = getWebsiteAssetUrl("banner-section/livingRoomBanner.png");
  const bed_room = getWebsiteAssetUrl("banner-section/bedroomBanner.png");
  const kitchen = getWebsiteAssetUrl("banner-section/kitchenBanner.png");

  return (
    <section
      aria-label="Featured Categories"
      className="my-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6"
    >
      {/* Living Room */}
      <div className="group relative aspect-[548/664] overflow-hidden bg-[#F3F5F7] md:row-span-2 md:aspect-auto md:h-full">
        <Image
          src={living_room}
          alt="Living Room"
          unoptimized
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-bottom transition-transform duration-500 group-hover:scale-[1.03]"
        />

        <div className="absolute top-6 left-6 z-10 sm:top-8 sm:left-8 lg:top-10 lg:left-10">
          <h2 className="text-2xl font-medium tracking-tight text-neutral-900 sm:text-3xl lg:text-[34px]">
            Living Room
          </h2>

          <Link
            className="mt-2 inline-flex items-center gap-1.5 border-b border-neutral-900 pb-0.5 text-sm font-medium text-neutral-900 transition-opacity hover:opacity-70 sm:text-base"
            href="#livingroom"
          >
            Shop Now <MoveRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Bedroom */}
      <div className="group relative aspect-[548/319] overflow-hidden bg-[#F3F5F7]">
        <Image
          src={bed_room}
          alt="Bedroom"
          unoptimized
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-right transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute bottom-6 left-6 z-10 sm:bottom-8 sm:left-8 lg:bottom-10 lg:left-10">
          <h2 className="text-2xl font-medium tracking-tight text-neutral-900 sm:text-3xl lg:text-[34px]">
            Bedroom
          </h2>

          <Link
            className="mt-2 inline-flex items-center gap-1.5 border-b border-neutral-900 pb-0.5 text-sm font-medium text-neutral-900 transition-opacity hover:opacity-70 sm:text-base"
            href="#bedroom"
          >
            Shop Now <MoveRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Kitchen */}
      <div className="group relative aspect-[548/319] overflow-hidden bg-[#F3F5F7]">
        <Image
          src={kitchen}
          alt="Kitchen"
          unoptimized
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-right transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute bottom-6 left-6 z-10 sm:bottom-8 sm:left-8 lg:bottom-10 lg:left-10">
          <h2 className="text-2xl font-medium tracking-tight text-neutral-900 sm:text-3xl lg:text-[34px]">
            Kitchen
          </h2>

          <Link
            className="mt-2 inline-flex items-center gap-1.5 border-b border-neutral-900 pb-0.5 text-sm font-medium text-neutral-900 transition-opacity hover:opacity-70 sm:text-base"
            href="#kitchen"
          >
            Shop Now <MoveRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Banner;
