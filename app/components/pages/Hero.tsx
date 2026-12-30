import CarouselComponent from "../../../components/ui/carousel3";
import { getWebsiteAssetUrl } from "@/lib/supabase/storage";

export default function Hero() {
  const image3 = getWebsiteAssetUrl("hero-section/furniture-.jpg");
  console.log(image3);
  return (
    <section className="mb-8 sm:mb-10">
      {/* slider */}
      <div className="mt-2 w-full">
        <CarouselComponent />
      </div>

      {/* header */}
      <div className="mt-6 flex flex-col gap-4 sm:mt-8 md:flex-row md:items-center md:justify-between md:gap-8">
        {/* title */}
        <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
          Simply Unique<span className="text-neutral-500">/</span>
          <br />
          Simply Better<span className="font-serif text-neutral-500">.</span>
        </h1>

        {/* paragraph */}
        <p className="max-w-md text-sm leading-relaxed text-neutral-500 sm:text-base lg:mr-6 lg:text-lg">
          <span className="font-semibold text-neutral-900">3legant</span> is a
          gift &amp; decorations store based in HCMC, Vietnam. Est since 2019.
        </p>
      </div>
    </section>
  );
}
