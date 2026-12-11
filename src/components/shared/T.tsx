"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Dictionary } from "@/lib/i18n";

type Section = keyof Dictionary;
type KeyOf<S extends Section> = keyof Dictionary[S] & string;

export type TranslationPath = {
  [S in Section]: `${S}.${KeyOf<S>}`;
}[Section];

export function T({ k }: { k: TranslationPath }) {
  const { locale, t } = useLanguage();
  const [section, key] = k.split(".") as [Section, string];
  const group = t[section] as Record<string, string>;
  const text = group[key] ?? k;

  return (
    <span
      key={`${locale}-${k}`}
      className="animate-in fade-in duration-200"
    >
      {text}
    </span>
  );
}
