"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registro do service worker é best-effort — app funciona sem PWA.
      });
    }
  }, []);

  return null;
}
