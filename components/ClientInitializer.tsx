"use client";

import { useEffect } from "react";

export function ClientInitializer() {
  useEffect(() => {
    const savedLang = localStorage.getItem("farm-trust-lang");
    if (savedLang === "en" || savedLang === "rw") {
      // Language is managed by LanguageProvider - we need to sync on mount
    }
  }, []);
  return null;
}
