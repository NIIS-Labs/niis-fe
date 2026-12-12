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
        "fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-background/82 backdrop-blur-md transition-opacity duration-200",
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <div className="relative flex size-52 items-center justify-center sm:size-56">
        {/* Soft Ambient Solar Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-amber-600/20 via-amber-400/25 to-yellow-200/20 blur-2xl dark:from-amber-500/20 dark:via-amber-300/20 dark:to-yellow-100/15"
          style={{ animation: "chimlac-breathe 3.4s ease-in-out infinite" }}
        />

        {/* Subtle Dark-Bronze Inner Disc for Crisp Contrast in Light & Dark Modes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-9 rounded-full border border-amber-700/15 bg-gradient-to-b from-stone-900/90 via-stone-950/92 to-neutral-950/95 shadow-[inset_0_0_24px_rgba(234,179,8,0.12),0_12px_32px_rgba(0,0,0,0.22)] dark:border-amber-300/15 dark:from-stone-900/75 dark:via-stone-950/85 dark:to-black/90"
        />

        {/* Layer 1: Outer Đông Sơn Bronze Drum Sun-Ray & Bead Ring (Slow Clockwise) */}
        <svg
          viewBox="0 0 220 220"
          className="absolute inset-0 size-full text-amber-600/80 dark:text-amber-300/75"
          style={{ animation: "chimlac-spin 24s linear infinite" }}
          fill="none"
          aria-hidden="true"
        >
          {/* Outer fine rim */}
          <circle
            cx="110"
            cy="110"
            r="96"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.4"
          />
          {/* Main bronze drum ring */}
          <circle
            cx="110"
            cy="110"
            r="86"
            stroke="currentColor"
            strokeWidth="1.6"
            opacity="0.7"
          />
          {/* 16 Authentic Tapered Đông Sơn Sun Rays */}
          {Array.from({ length: 16 }).map((_, i) => (
            <polygon
              key={`ray-${i}`}
              points="110,6 106.8,19 113.2,19"
              fill="currentColor"
              opacity={i % 2 === 0 ? "0.9" : "0.5"}
              transform={`rotate(${i * 22.5} 110 110)`}
            />
          ))}
          {/* 32 Fine Đông Sơn Bead Dots */}
          {Array.from({ length: 32 }).map((_, i) => (
            <circle
              key={`dot-${i}`}
              cx="110"
              cy="29.5"
              r={i % 2 === 0 ? "1.35" : "0.85"}
              fill="currentColor"
              opacity={i % 2 === 0 ? "0.75" : "0.4"}
              transform={`rotate(${i * 11.25} 110 110)`}
            />
          ))}
        </svg>

        {/* Layer 2: Luminous Dual Orbital Comet Arcs (Smooth Counter-Clockwise) */}
        <svg
          viewBox="0 0 220 220"
          className="absolute inset-0 size-full"
          style={{ animation: "chimlac-spin-reverse 2.8s linear infinite" }}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="chimlac-arc-1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
              <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#fef3c7" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="chimlac-arc-2" x1="100%" y1="100%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
              <stop offset="65%" stopColor="#d97706" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#fde68a" stopOpacity="0.95" />
            </linearGradient>
            <filter id="chimlac-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Primary sweeping golden comet arc */}
          <path
            d="M 110 34 A 76 76 0 0 1 184 96"
            stroke="url(#chimlac-arc-1)"
            strokeWidth="2.4"
            strokeLinecap="round"
            filter="url(#chimlac-glow)"
          />
          <circle
            cx="184"
            cy="96"
            r="2.8"
            fill="#fef3c7"
            filter="url(#chimlac-glow)"
          />

          {/* Secondary opposite trailing arc */}
          <path
            d="M 110 186 A 76 76 0 0 1 36 124"
            stroke="url(#chimlac-arc-2)"
            strokeWidth="2"
            strokeLinecap="round"
            filter="url(#chimlac-glow)"
          />
          <circle
            cx="36"
            cy="124"
            r="2.2"
            fill="#fde68a"
            filter="url(#chimlac-glow)"
          />
        </svg>

        {/* Layer 3: Inner Sacred Hairline Ring & 4 Cardinal Diamonds (Slow Clockwise) */}
        <svg
          viewBox="0 0 220 220"
          className="absolute inset-0 size-full text-amber-400/55 dark:text-amber-300/45"
          style={{ animation: "chimlac-spin 14s linear infinite" }}
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="110"
            cy="110"
            r="68"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="3 5"
          />
          {[0, 90, 180, 270].map((deg) => (
            <polygon
              key={`diamond-${deg}`}
              points="110,39 112.5,42 110,45 107.5,42"
              fill="currentColor"
              opacity="0.85"
              transform={`rotate(${deg} 110 110)`}
            />
          ))}
        </svg>

        {/* Center: New Golden-Ivory Chim Lạc Đông Sơn with Subtle Soaring Motion */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/chim-lac.png"
          alt="Chim Lạc Đông Sơn"
          className="relative z-10 w-28 select-none object-contain drop-shadow-[0_0_14px_rgba(251,191,36,0.35)] sm:w-32"
          style={{ animation: "chimlac-soar 3.2s ease-in-out infinite" }}
        />
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <p className="text-xs font-medium tracking-[0.14em] text-foreground/80">
          {displayLabel}
        </p>
        <div
          aria-hidden="true"
          className="h-0.5 w-12 rounded-full bg-gradient-to-r from-transparent via-amber-500/75 to-transparent"
        />
      </div>
    </div>
  );
}
