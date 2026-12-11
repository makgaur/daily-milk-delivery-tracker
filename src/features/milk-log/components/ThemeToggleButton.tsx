import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/motion/button/base";
import type { ThemePreference } from "../../../hooks/useThemePreference";

type ThemeToggleButtonProps = {
  theme: ThemePreference;
  onToggle: () => void;
};

export function ThemeToggleButton({
  theme,
  onToggle,
}: ThemeToggleButtonProps) {
  const nextTheme = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? Sun : Moon;

  return (
    <Button
      className="theme-toggle"
      variant="outline"
      size="icon"
      type="button"
      aria-label={`Switch to ${nextTheme} mode`}
      title={`Switch to ${nextTheme} mode`}
      onClick={onToggle}
    >
      <Icon aria-hidden="true" size={17} />
    </Button>
  );
}
