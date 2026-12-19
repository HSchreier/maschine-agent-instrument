import { useState, useCallback, useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage";

export type ThemeMode = "light" | "dark" | "system";

export function useTheme() {
  const [theme, setThemeState] = useLocalStorage<ThemeMode>(
    "theme-mode",
    "system",
  );
  const [actualTheme, setActualTheme] = useState<"light" | "dark">("light");

  // Determine actual theme based on setting and system preference
  useEffect(() => {
    if (theme === "system") {
      const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setActualTheme(isDark ? "dark" : "light");
    } else {
      setActualTheme(theme);
    }

    // Apply theme to document
    if (theme === "system") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", theme);
    }
  }, [theme]);

  const setTheme = useCallback(
    (newTheme: ThemeMode) => {
      setThemeState(newTheme);
    },
    [setThemeState],
  );

  return {
    theme,
    setTheme,
    actualTheme,
  };
}
