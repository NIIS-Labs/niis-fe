"use client";

import { Suspense, useCallback, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { useGlobalLoading } from "@/components/providers/LoadingProvider";

const MIN_VISIBLE_MS = 280;
const SAFETY_TIMEOUT_MS = 8000;
const NAV_TASK_KEY = "route-navigation";

function NavigationLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { setTaskLoading } = useGlobalLoading();

  const navigatingRef = useRef(false);
  const startedAtRef = useRef<number>(0);
  const hideTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const routeKey = `${pathname}?${searchParams.toString()}`;
  const prevRouteKeyRef = useRef(routeKey);

  const clearTimers = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const finishNavigation = useCallback(() => {
    navigatingRef.current = false;
    setTaskLoading(NAV_TASK_KEY, false);
  }, [setTaskLoading]);

  const startNavigation = useCallback(() => {
    clearTimers();
    navigatingRef.current = true;
    startedAtRef.current = Date.now();
    setTaskLoading(NAV_TASK_KEY, true);

    safetyTimerRef.current = window.setTimeout(() => {
      finishNavigation();
      safetyTimerRef.current = null;
    }, SAFETY_TIMEOUT_MS);
  }, [clearTimers, finishNavigation, setTaskLoading]);

  // Clear route navigation lock once destination mounts (page-level data loaders keep overlay up until ready)
  useEffect(() => {
    if (prevRouteKeyRef.current === routeKey) return;
    prevRouteKeyRef.current = routeKey;

    if (!navigatingRef.current) return;

    clearTimers();
    const elapsed = Date.now() - startedAtRef.current;
    const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);

    if (remaining === 0) {
      finishNavigation();
    } else {
      hideTimerRef.current = window.setTimeout(() => {
        finishNavigation();
        hideTimerRef.current = null;
      }, remaining);
    }
  }, [routeKey, clearTimers, finishNavigation]);

  // Listen to internal anchor clicks across the app
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      const anchorTarget = anchor.getAttribute("target");
      if (anchorTarget && anchorTarget !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;

      if (
        nextUrl.pathname === window.location.pathname &&
        nextUrl.search === window.location.search
      ) {
        return;
      }

      startNavigation();
    };

    document.addEventListener("click", handleDocumentClick);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
      clearTimers();
      setTaskLoading(NAV_TASK_KEY, false);
    };
  }, [startNavigation, clearTimers, setTaskLoading]);

  return null;
}

export function NavigationLoader() {
  return (
    <Suspense fallback={null}>
      <NavigationLoaderInner />
    </Suspense>
  );
}
