"use client";

import { useEffect, useState } from "react";

import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface ChimLacLoaderProps {
  visible?: boolean;
  targetLocale?: Locale;
  label?: string;
}

export function ChimLacLoader({
  visible = true,
  targetLocale,
  label,
}: ChimLacLoaderProps) {
  const [rendered, setRendered] = useState(visible);

  useEffect(() => {
    if (visible) {
      setRendered(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setRendered(false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!rendered) return null;

  const displayLabel =
    label ??
    (targetLocale === "en"
      ? "Switching to English..."
      : targetLocale === "vi"
        ? "Đang chuyển sang Tiếng Việt..."
        : "Đang tải...");

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-background/80 backdrop-blur-md transition-opacity duration-200",
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <div className="relative flex size-44 items-center justify-center sm:size-48">
        {/* Rotating Golden Đông Sơn Sun Ring */}
        <svg
          viewBox="0 0 140 140"
          className="absolute inset-0 size-full animate-[spin_9s_linear_infinite] text-amber-500/85 dark:text-amber-400/80"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="70"
            cy="70"
            r="60"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeDasharray="4 4"
            opacity="0.75"
          />
          <circle
            cx="70"
            cy="70"
            r="51"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.45"
          />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="70"
              y1="6"
              x2="70"
              y2="15"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              transform={`rotate(${i * 30} 70 70)`}
            />
          ))}
        </svg>

        {/* Crisp Chim Lạc Đông Sơn in Center */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/chim-lac.png"
          alt="Chim Lạc Đông Sơn"
          className="relative z-10 w-28 select-none object-contain mix-blend-multiply dark:invert dark:mix-blend-screen sm:w-32"
        />
      </div>

      <p className="text-xs font-medium tracking-wider text-muted-foreground">
        {displayLabel}
      </p>
    </div>
  );
}
