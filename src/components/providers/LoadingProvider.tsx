"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { ChimLacLoader } from "@/components/shared/ChimLacLoader";

interface LoadingTask {
  key: string;
  label?: string;
}

interface LoadingContextValue {
  isLoading: boolean;
  setTaskLoading: (key: string, active: boolean, label?: string) => void;
}

const LoadingContext = createContext<LoadingContextValue | undefined>(
  undefined
);

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const { locale, isSwitching } = useLanguage();
  const [tasks, setTasks] = useState<LoadingTask[]>([]);

  const setTaskLoading = useCallback(
    (key: string, active: boolean, label?: string) => {
      setTasks((prev) => {
        const idx = prev.findIndex((item) => item.key === key);
        if (active) {
          if (idx !== -1) {
            if (prev[idx].label === label) return prev;
            const next = [...prev];
            next[idx] = { key, label };
            return next;
          }
          return [...prev, { key, label }];
        }
        if (idx === -1) return prev;
        return prev.filter((item) => item.key !== key);
      });
    },
    []
  );

  const isLoading = tasks.length > 0;
  const activeLabel =
    tasks.find((item) => item.label)?.label ??
    (locale === "en" ? "Loading..." : "Đang tải...");

  const value = useMemo<LoadingContextValue>(
    () => ({
      isLoading: isLoading || isSwitching,
      setTaskLoading,
    }),
    [isLoading, isSwitching, setTaskLoading]
  );

  return (
    <LoadingContext.Provider value={value}>
      {children}
      {/* Single unified full-screen blurred Chim Lac loader (yields to language switch label when switching) */}
      <ChimLacLoader visible={isLoading && !isSwitching} label={activeLabel} />
    </LoadingContext.Provider>
  );
}

export function useGlobalLoading(): LoadingContextValue {
  const ctx = useContext(LoadingContext);
  if (!ctx) {
    throw new Error("useGlobalLoading must be used within a LoadingProvider");
  }
  return ctx;
}

/**
 * Keeps the single full-screen blurred Chim Lac loader active
 * until `active` becomes `false` (or the component unmounts).
 */
export function usePageLoader(key: string, active: boolean, label?: string) {
  const { setTaskLoading } = useGlobalLoading();

  useIsomorphicLayoutEffect(() => {
    setTaskLoading(key, active, label);
  }, [key, active, label, setTaskLoading]);

  useEffect(() => {
    return () => {
      setTaskLoading(key, false);
    };
  }, [key, setTaskLoading]);
}
