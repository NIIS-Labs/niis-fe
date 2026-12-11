"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { useGlobalLoading } from "@/components/providers/LoadingProvider";
import { ChimLacLoader } from "@/components/shared/ChimLacLoader";

export default function Loading() {
  const { locale } = useLanguage();
  const { isLoading } = useGlobalLoading();

  // If the unified global loader is already showing, avoid stacking a second blur layer
  if (isLoading) return null;

  return (
    <ChimLacLoader
      visible
      label={locale === "en" ? "Loading..." : "Đang tải..."}
    />
  );
}
