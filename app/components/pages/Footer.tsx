import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-black w-full text-white mt-auto">
    <div className="mx-4 sm:mx-8 lg:mx-16 xl:mx-12">
      <div className="m-12">
        <div className="flex justify-between items-center">
          {/* left logo and description */}
          <div className="flex gap-5 items-center">
            <div className="text-2xl font-bold">
              <h1>3legant.</h1>
            </div>
            <div className="text-2xl text-gray-400">|</div>
            <div className="text-sm text-gray-400 ">
              <p>Gift & Decoration store</p>
            </div>
          </div>
          {/* navbar */}
          <div className="flex gap-10 ">
            <Link className="hover:text-gray-400" href="">
              Home
            </Link>
            <Link className="hover:text-gray-400" href="">
              Shop
            </Link>
            <Link className="hover:text-gray-400" href="">
              Product
            </Link>
            <Link className="hover:text-gray-400" href="">
              Blog
            </Link>
            <Link className="hover:text-gray-400" href="">
              Contact Us
            </Link>
          </div>
        </div>
        <div className="my-12">
          <hr className="border-gray-500" />
        </div>
        {/* bottom-part */}
        <div className="flex justify-between items-center">
          {/* copyright */}
          <div className="flex gap-5">
            <div className="flex gap-2 text-gray-400">
              <p>Copyright © 2026 3legant.</p>
              <p>All rights reserved</p>
            </div>

            <Link href="/">Privacy Policy</Link>
            <Link href="/">Terms of Use</Link>
          </div>
          {/* social */}
          <div className="flex gap-3">
            <Image
              src="/images/footer-section/instagram.png"
              alt="instagram"
              width={25}
              height={20}
            />
            <Image
              src="/images/footer-section/facebook.png"
              alt="instagram"
              width={25}
              height={20}
            />
            <Image
              src="/images/footer-section/youtube.png"
              alt="instagram"
              width={25}
              height={20}
            />
          </div>
        </div>
      </div>
    </div>
    </footer>
  );
}
