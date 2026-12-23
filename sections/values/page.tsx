"use client";

import { Banknote, LockKeyhole, PhoneIcon, TruckIcon } from "lucide-react";

const valueItems = [
  {
    title: "Free Shipping",
    description: "Order above $200",
    icon: TruckIcon,
  },
  {
    title: "Money-back",
    description: "30 days guarantee",
    icon: Banknote,
  },
  {
    title: "Secure payments",
    description: "Secured by stripe",
    icon: LockKeyhole,
  },
  {
    title: "24/7 Support",
    description: "Phone and Email support",
    icon: PhoneIcon,
  },
];

export default function Values() {
  return (
    <section
      aria-label="Store values"
      className="my-8 grid grid-cols-2 gap-3 sm:my-10 sm:gap-4 lg:grid-cols-4 lg:gap-6"
    >
      {valueItems.map(({ title, description, icon: Icon }) => (
        <div
          key={title}
          className="flex flex-col justify-center gap-2 bg-gray-200 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
        >
          <Icon
            className="mb-1 size-8 stroke-[1.5] text-neutral-900 sm:size-10 lg:size-12"
            aria-hidden="true"
          />
          <h3 className="text-base font-medium leading-snug text-neutral-900 sm:text-xl lg:text-2xl">
            {title}
          </h3>
          <p className="text-xs leading-relaxed text-gray-500 sm:text-sm">
            {description}
          </p>
        </div>
      ))}
    </section>
  );
}
