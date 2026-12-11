import {
  ChevronLeft,
  ChevronRight,
  Menu,
  Milk,
  PanelLeft,
} from "lucide-react";
import { AnimatedSidebarTrigger } from "@/components/motion/animated-sidebar";
import { Button } from "@/components/motion/button/base";
import { money } from "../../../lib/formatters";
import type { ThemePreference } from "../../../hooks/useThemePreference";
import { ThemeToggleButton } from "./ThemeToggleButton";

type AppHeaderProps = {
  title: string;
  subtitle: string;
  month: Date;
  rate: number;
  cloudStatus: string;
  theme: ThemePreference;
  onThemeToggle: () => void;
  showMonthNavigation: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function AppHeader({
  title,
  subtitle,
  month,
  rate,
  cloudStatus,
  theme,
  onThemeToggle,
  showMonthNavigation,
  onPrevious,
  onNext,
}: AppHeaderProps) {
  const statusTone = /failed|error|retry/i.test(cloudStatus)
    ? "error"
    : /loading|syncing|saving|creating/i.test(cloudStatus)
      ? "pending"
      : "success";

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-utilities">
          <AnimatedSidebarTrigger className="sidebar-toggle">
            <PanelLeft
              aria-hidden="true"
              className="desktop-nav-icon"
              size={18}
            />
            <Menu
              aria-hidden="true"
              className="mobile-nav-icon"
              size={19}
            />
          </AnimatedSidebarTrigger>
          <ThemeToggleButton theme={theme} onToggle={onThemeToggle} />
        </div>
        <div className="page-heading">
          <p className="eyebrow">MILKLOG / {title.toUpperCase()}</p>
          <h1>{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>
        <div className="header-actions">
          <span className="cloud-status">
            <span className={`status-dot ${statusTone}`} />
            {cloudStatus}
          </span>
          {showMonthNavigation && (
            <nav className="month-nav" aria-label="Calendar month">
              <Button
                className="month-nav-button"
                variant="outline"
                size="icon"
                type="button"
                aria-label="Previous month"
                onClick={onPrevious}
              >
                <ChevronLeft aria-hidden="true" size={17} />
              </Button>
              <span className="month-label">
                {month.toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <Button
                className="month-nav-button"
                variant="outline"
                size="icon"
                type="button"
                aria-label="Next month"
                onClick={onNext}
              >
                <ChevronRight aria-hidden="true" size={17} />
              </Button>
            </nav>
          )}
          <div
            className="rate-chip"
            title={`Default rate: ${money(rate)} per litre`}
          >
            <Milk aria-hidden="true" size={16} />
            <span>{money(rate)}</span>
            <span className="rate-unit">default / litre</span>
          </div>
        </div>
      </div>
    </header>
  );
}
