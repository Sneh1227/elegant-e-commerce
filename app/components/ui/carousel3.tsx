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
} from "@/app/components/ui/carousel";

const images = [
  "/images/hero-section/hero-furniture-1.png",
  "/images/hero-section/hero-furniture-2.jpg",
  "/images/hero-section/furniture-3.jpg",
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
                  priority={index === 0}
                  sizes="(min-width: 1280px) calc(100vw - 15rem), (min-width: 1024px) calc(100vw - 11rem), (min-width: 640px) calc(100vw - 7rem), calc(100vw - 2rem)"
                  className="object-cover"
                />
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="h-15 w-15" />
        <CarouselNext className="h-15 w-15" />
        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 justify-center gap-2">
          {Array.from({ length: count }).map((_, index) => (
            <button
              key={index}
              type="button"
              className={cn(
                "h-2.5 w-2.5 rounded-full border border-black/15 shadow-xs transition-all",
                index + 1 === current
                  ? "w-8 bg-white"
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
