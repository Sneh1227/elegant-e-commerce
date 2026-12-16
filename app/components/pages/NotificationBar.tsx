"use client";

import { useEffect, useRef, useState } from "react";
import { MoveRightIcon, TicketPercent, X } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type NotificationBarVariant = "default" | "dark" | "info" | "success" | "warning";

export type NotificationBarProps = {
  message?: React.ReactNode;
  ctaText?: string;
  ctaHref?: string;
  icon?: React.ReactNode;
  showIcon?: boolean;
  dismissible?: boolean;
  onClose?: () => void;
  variant?: NotificationBarVariant;
  className?: string;
};

const variantStyles: Record<NotificationBarVariant, string> = {
  default: "bg-gray-200 text-neutral-900",
  dark: "bg-neutral-900 text-white",
  info: "bg-sky-50 text-sky-950 border-b border-sky-200",
  success: "bg-emerald-50 text-emerald-950 border-b border-emerald-200",
  warning: "bg-amber-50 text-amber-950 border-b border-amber-200",
};

export function NotificationBar({
  message,
  ctaText,
  ctaHref = "#shop",
  icon,
  showIcon = true,
  dismissible = true,
  onClose,
  variant = "default",
  className,
}: NotificationBarProps) {
  const [isMounted, setIsMounted] = useState(true);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);

    closeTimerRef.current = setTimeout(() => {
      setIsMounted(false);
      onClose?.();
    }, 300);
  };

  if (!isMounted) {
    return null;
  }

  const displayMessage = message ?? "30% off storewide — Limited time!";
  const displayCtaText =
    ctaText !== undefined
      ? ctaText
      : message === undefined
        ? "Shop Now"
        : undefined;

  return (
    <div
      role="region"
      aria-label="Notification"
      className={cn(
        "grid w-full transition-[grid-template-rows,opacity,margin] duration-300 ease-out",
        isClosing
          ? "pointer-events-none mb-0 grid-rows-[0fr] opacity-0"
          : "mb-2 grid-rows-[1fr] opacity-100",
        className,
      )}
    >
      <div className="overflow-hidden">
        <div
          className={cn(
            "relative flex min-h-10 w-full items-center justify-center px-9 py-2 text-xs transition-transform duration-300 ease-out sm:px-12 sm:text-sm",
            isClosing ? "-translate-y-2" : "translate-y-0",
            variantStyles[variant],
          )}
        >
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center sm:gap-x-3">
            {showIcon && (
              <span className="shrink-0" aria-hidden="true">
                {icon ?? <TicketPercent className="size-4 sm:size-5" />}
              </span>
            )}

            <p className="font-semibold leading-snug">{displayMessage}</p>

            {displayCtaText && (
              <Link
                href={ctaHref}
                className={cn(
                  "inline-flex items-center gap-1.5 whitespace-nowrap border-b font-medium transition-colors",
                  variant === "dark"
                    ? "border-emerald-400 text-emerald-400 hover:border-emerald-300 hover:text-emerald-300"
                    : "border-blue-600 text-blue-600 hover:border-blue-700 hover:text-blue-700",
                )}
              >
                <span>{displayCtaText}</span>
                <MoveRightIcon className="size-3.5 sm:size-4" aria-hidden="true" />
              </Link>
            )}
          </div>

          {dismissible && (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close notification"
              className={cn(
                "absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full opacity-75 transition-colors hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:right-4",
                variant === "dark"
                  ? "hover:bg-white/15"
                  : "hover:bg-black/10",
              )}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default NotificationBar;
