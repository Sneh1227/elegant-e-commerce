"use client";

import Link from "next/link";
import { PackageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type OrderItem = {
  id: string;
  date: string;
  status: string;
  price: string;
};

const orders: OrderItem[] = [];

export default function OrdersSection() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-neutral-900">Orders History</h2>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/60 px-6 py-12 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-neutral-200/70 text-neutral-600">
            <PackageIcon className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-medium text-neutral-900">
              No orders yet
            </p>
            <p className="text-sm text-neutral-500">
              When you place an order, your order history and status will appear
              here.
            </p>
          </div>
          <Button render={<Link href="/#shop" />} className="mt-1">
            Start Shopping
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b text-neutral-500">
                <th className="py-3 font-medium">Number ID</th>
                <th className="py-3 font-medium">Dates</th>
                <th className="py-3 font-medium">Status</th>
                <th className="py-3 font-medium">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="py-4 font-medium text-neutral-900">
                    {order.id}
                  </td>
                  <td className="py-4 text-neutral-600">{order.date}</td>
                  <td className="py-4 text-neutral-600">{order.status}</td>
                  <td className="py-4 text-neutral-900">{order.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
