import CarouselComponent from "../../../components/ui/carousel3";
export default function Hero() {
  return (
    <div className="mb-6">
      {/* slider */}
      <div className="w-full mt-2">
        <CarouselComponent />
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
