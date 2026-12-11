import { useCallback, useLayoutEffect, useState } from "react";
import { errorMessage } from "../lib/formatters";

export type ThemePreference = "light" | "dark";

const THEME_STORAGE_KEY = "milklog-theme";

function readThemePreference(): ThemePreference {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark"
      ? "dark"
      : "light";
  } catch (error) {
    console.error("Could not read theme preference:", error);
    return "light";
  }
}

export function useThemePreference(onStorageError: (message: string) => void) {
  const [theme, setTheme] = useState<ThemePreference>(readThemePreference);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (error) {
      console.error("Could not save theme preference:", error);
      onStorageError(`Theme preference could not be saved: ${errorMessage(error)}`);
    }
    setTheme(nextTheme);
  }, [onStorageError, theme]);

  return { theme, toggleTheme };
}
