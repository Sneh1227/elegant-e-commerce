"use client";

import { MoveRightIcon, TicketPercent, X } from "lucide-react";
import Link from "next/link";

export default function NotificationBar() {
  return (
    <div className="flex justify-center items-center gap-4 bg-gray-300 w-full h-10 mb-2">
      <div>
        <TicketPercent />
      </div>
      <div className="font-semibold">30% off storewide — Limited time!</div>
      <div className="text-blue-600 border-b-2 border-blue-500">
        <Link className="flex gap-2 items-center" href="">
          Shop Now <MoveRightIcon />
        </Link>
      </div>
      <div className="absolute right-2 text-sm">
        <button>
          <X />
        </button>
      </div>
    </div>
  );
}
