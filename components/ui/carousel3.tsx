"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

import { getWebsiteAssetUrl } from "@/lib/supabase/storage";

const image1 = getWebsiteAssetUrl("hero-section/hero-furniture-1.png");
const image2 = getWebsiteAssetUrl("hero-section/hero-furniture-2.jpg");
const image3 = getWebsiteAssetUrl("hero-section/furniture-3.jpg");

const images = [
  image1,
  image2,
  image3
];

export default function CarouselComponent() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!api) {
      return;
    }

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  return (
    <div className="w-full">
      <Carousel setApi={setApi} className="w-full">
        <CarouselContent>
          {images.map((src, index) => (
            <CarouselItem key={index}>
              <figure className="relative aspect-[1120/536] w-full overflow-hidden rounded-lg">
                <Image
                  src={src}
                  alt={`Image ${index + 1}`}
                  fill
                  unoptimized
                  priority={index === 0}
                  sizes="(min-width: 1280px) calc(100vw - 15rem), (min-width: 1024px) calc(100vw - 11rem), (min-width: 640px) calc(100vw - 7rem), calc(100vw - 2rem)"
                  className="object-cover"
                />
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2 size-8 border-0 bg-white/90 shadow-md hover:bg-white sm:left-4 sm:size-10 md:left-6 md:size-12 lg:left-10 lg:size-14 [&>svg]:size-4 sm:[&>svg]:size-5 md:[&>svg]:size-6" />
        <CarouselNext className="right-2 size-8 border-0 bg-white/90 shadow-md hover:bg-white sm:right-4 sm:size-10 md:right-6 md:size-12 lg:right-10 lg:size-14 [&>svg]:size-4 sm:[&>svg]:size-5 md:[&>svg]:size-6" />
        <div className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 justify-center gap-1.5 sm:bottom-4 sm:gap-2">
          {Array.from({ length: count }).map((_, index) => (
            <button
              key={index}
              type="button"
              className={cn(
                "h-2 w-2 rounded-full border border-black/15 shadow-xs transition-all sm:h-2.5 sm:w-2.5",
                index + 1 === current
                  ? "w-6 bg-white sm:w-8"
                  : "bg-white/80 hover:bg-white",
              )}
              onClick={() => api?.scrollTo(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </Carousel>
    </div>
  );
}
