import { useSyncExternalStore } from "react";
import { useTheme } from "@/components/theme-provider";

const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)";

function getSystemTheme(): "dark" | "light" {
  return window.matchMedia(COLOR_SCHEME_QUERY).matches ? "dark" : "light";
}

function subscribeSystemTheme(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(COLOR_SCHEME_QUERY);
  mediaQuery.addEventListener("change", onStoreChange);
  return () => mediaQuery.removeEventListener("change", onStoreChange);
}

export function useResolvedTheme(): "dark" | "light" {
  const { theme } = useTheme();

  const systemTheme = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemTheme,
    () => "dark" as const,
  );

  if (theme === "system") {
    return systemTheme;
  }

  return theme;
}
