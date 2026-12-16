"use client";

import { MoveRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const Banner = () => {
  return (
    <div className="flex w-full h-full">
      <div>
        <div className="absolute ml-2 mt-2">
          <h1 className="text-3xl">Living Room</h1>
          <Link className="flex" href="#livingroom">
            Shop Now  <MoveRight />
          </Link>
        </div>
        <div>
          <Image
            src="/images/banner-section/livingRoomBanner.png"
            alt="Living Room"
            width={500}
            height={1000}
          />
        </div>
      </div>
      <div className="flex flex-col h-full w-[50%] mr-0">
        <div>
          <Image
            src="/images/banner-section/bedroomBanner.png"
            alt=""
            width={600}
            height={200}
          />
        </div>
        <div>
          <Image
            src="/images/banner-section/kitchenBanner.png"
            alt="kitchen banner"
            width={600}
            height={200}
          />
        </div>
      </div>
    </div>
  );
};

export default Banner;
