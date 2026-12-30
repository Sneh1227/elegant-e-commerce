"use client";

import { useState } from "react";
import { Mail, Loader2 } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { getWebsiteAssetUrl } from "@/lib/supabase/storage";
import Image from "next/image";

export default function NewsLetter() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const bg_image = getWebsiteAssetUrl("news-letter/news_BG.png");

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmed = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.add({
        type: "error",
        title: "Invalid email",
        description: "Please enter a valid email address.",
      });
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/newsletter`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
          },
          body: JSON.stringify({ email: trimmed }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Subscription failed.");
      }

      setEmail("");

      toast.add({
        type: "success",
        title: "Subscribed!",
        description: result.message,
      });
    } catch (error) {
      console.error("Newsletter subscription error:", error);

      toast.add({
        type: "error",
        title: "Subscription failed",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      aria-label="Newsletter signup"
      className="relative flex w-full items-center justify-center overflow-hidden bg-[#F2F4F6] px-4 py-14 sm:px-8 sm:py-16 md:h-88 md:py-0 lg:h-96"
    >
      {/* background image */}
      <div className="absolute inset-0 hidden md:block">
        <Image
          src={bg_image}
          alt=""
          fill
          unoptimized
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
      </div>
      <div className="relative z-10 flex w-full max-w-lg flex-col items-center gap-7 text-center sm:gap-9">
        <div className="flex flex-col items-center gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl lg:text-4xl">
            Join Our Newsletter
          </h2>

          <p className="text-sm text-neutral-600 sm:text-base lg:text-lg">
            Sign up for deals, new products and promotions
          </p>
        </div>

        <form
          onSubmit={handleSubscribe}
          noValidate
          className="flex h-12 w-full max-w-md items-center gap-3 rounded-md border border-neutral-400/70 bg-white/70 px-3.5 backdrop-blur-xs transition-colors focus-within:border-neutral-900"
        >
          <Mail
            className="size-5 shrink-0 text-neutral-600"
            aria-hidden="true"
          />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            aria-label="Email address"
            disabled={loading}
            className="h-full w-full min-w-0 bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-500 sm:text-base"
          />

          <button
            type="submit"
            disabled={loading}
            className="flex shrink-0 items-center gap-2 text-sm font-medium text-neutral-700 transition-colors hover:text-black disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? "Signing up..." : "Signup"}
          </button>
        </form>
      </div>
    </section>
  );
}
