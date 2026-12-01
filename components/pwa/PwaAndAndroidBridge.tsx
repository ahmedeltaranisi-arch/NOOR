"use client";

import { useEffect } from "react";

interface NoorAndroidBridge {
  setDarkMode?: (isDark: boolean) => void;
  notifyPageReady?: () => void;
}

declare global {
  interface Window {
    NoorAndroid?: NoorAndroidBridge;
  }
}

export function PwaAndAndroidBridge() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Register Service Worker for PWA & offline caching
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Ignore registration errors in restricted frames
      });
    }

    // 2. Sync NOOR Light/Dark theme with Android status & navigation bars
    const syncAndroidTheme = () => {
      try {
        const isDark = document.documentElement.classList.contains("dark");
        window.NoorAndroid?.setDarkMode?.(isDark);
      } catch {
        // Ignore bridge errors
      }
    };

    syncAndroidTheme();
    window.NoorAndroid?.notifyPageReady?.();

    const observer = new MutationObserver(syncAndroidTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
