import { money } from "../../../lib/formatters";

type AppHeaderProps = {
  month: Date;
  rate: number;
  onPrevious: () => void;
  onNext: () => void;
};

export function AppHeader({
  month,
  rate,
  onPrevious,
  onNext,
}: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand-row">
          <div className="brand-mark" aria-hidden="true">
            🥛
          </div>
          <div>
            <div className="brand-name">MilkLog</div>
            <div className="brand-subtitle">A little more in sync.</div>
          </div>
          <div className="rate-chip">
            <span className="rate-dot" />
            {money(rate)} <span className="rate-unit">/ litre</span>
          </div>
        </div>
        <nav className="month-nav" aria-label="Calendar month">
          <button
            className="icon-button"
            type="button"
            aria-label="Previous month"
            onClick={onPrevious}
          >
            ‹
          </button>
          <div className="month-label">
            {month.toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
            })}
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Next month"
            onClick={onNext}
          >
            ›
          </button>
        </nav>
      </div>
    </header>
  );
}
