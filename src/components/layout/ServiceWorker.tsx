"use client";

import { STATIC_DEMO, withBase } from "@/lib/runtime";
import { useEffect } from "react";

export function ServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production" && !STATIC_DEMO) {
      navigator.serviceWorker.register(withBase("/sw.js")).catch(() => {});
    }
  }, []);
  return null;
}
