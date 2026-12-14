import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/app/components/ui/carousel";
import Image from "next/image";
export default function Hero() {
  return (
    <div className="mb-6">
      {/* slider */}
      <div className="w-full">
        <Carousel>
          <CarouselContent className="py-5">
            <CarouselItem>
              <div className="w-full h-[600px]">
                <Image
                  src="/images/hero-section/hero-furniture-1.png"
                  alt="hero image"
                  width={1400}
                  height={1000}
                  className="w-full h-full object-cover"
                />
              </div>
            </CarouselItem>

            <CarouselItem>
              <div className="w-full h-[600px]">
                <Image
                  src="/images/hero-section/hero-furniture-2.jpg"
                  alt="furniture 2"
                  width={1400}
                  height={1000}
                  className="w-full h-full object-cover"
                />
              </div>
            </CarouselItem>

            <CarouselItem>
              <div className="w-full h-[600px]">
                <Image
                  src="/images/hero-section/furniture-3.jpg"
                  alt="furniture 2"
                  width={1400}
                  height={1000}
                  className="w-full h-full object-cover"
                />
              </div>
            </CarouselItem>
          </CarouselContent>

          <CarouselPrevious size={"lg"} />
          <CarouselNext size={"lg"} />
        </Carousel>
      </div>
      {/* header */}
      <div className="flex mt-2 justify-between items-center">
        {/* title */}
        <div className="text-7xl font-semibold">
          <h1>
            Simply Unique<span className="text-gray-500">/</span>
          </h1>
          <h1>
            Simply Better<span className="text-gray-500 font-serif">.</span>
          </h1>
        </div>
        {/* paragraph */}
        <div className="w-100 mr-6 text-lg">
          <h1 className="text-gray-400">
            <span className="font-semibold text-black">3legant</span> is a gift
            & decorations store based in HCMC, Vietnam. Est since 2019.
          </h1>
        </div>
      </div>
    </div>
  );
}
