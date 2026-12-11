"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { ChimLacLoader } from "@/components/shared/ChimLacLoader";
import {
  getDictionary,
  LOCALE_COOKIE,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";

const LOCALE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

interface LanguageContextValue {
  locale: Locale;
  t: Dictionary;
  isSwitching: boolean;
  setLocale: (next: Locale) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

interface LanguageProviderProps {
  initialLocale: Locale;
  children: React.ReactNode;
}

export function LanguageProvider({
  initialLocale,
  children,
}: LanguageProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [isSwitching, setIsSwitching] = useState(false);
  const [pendingLocale, setPendingLocale] = useState<Locale>(initialLocale);
  const swapTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;

      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);

      setPendingLocale(next);
      setIsSwitching(true);

      if (typeof document !== "undefined") {
        const secure = window.location.protocol === "https:" ? "; Secure" : "";
        document.cookie = `${LOCALE_COOKIE}=${next}; Path=/; Max-Age=${LOCALE_MAX_AGE}; SameSite=Lax${secure}`;
        document.documentElement.lang = next;
      }

      // Swap text smoothly behind the Chim Lac sun ring loader, then fade out
      swapTimerRef.current = window.setTimeout(() => {
        setLocaleState(next);
      }, 320);

      hideTimerRef.current = window.setTimeout(() => {
        setIsSwitching(false);
      }, 750);
    },
    [locale]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      t: getDictionary(locale),
      isSwitching,
      setLocale,
    }),
    [locale, isSwitching, setLocale]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
      <ChimLacLoader visible={isSwitching} targetLocale={pendingLocale} />
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
