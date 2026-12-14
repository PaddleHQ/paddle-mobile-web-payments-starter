"use client";

import { useEffect } from "react";

// The layout renders the config's default theme; a ?theme= from the app overrides it per buyer.
export function useThemeParam(theme: "light" | "dark" | undefined) {
  useEffect(() => {
    if (theme) document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
}
