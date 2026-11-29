function SkeletonBlock({ className = "" }: { className?: string }) {
  return <span className={`skeleton-block ${className}`} />;
}

export function AppSkeleton() {
  return (
    <div className="app-shell skeleton-page" aria-busy="true">
      <p className="sr-only" role="status">
        Loading MilkLog and household records…
      </p>
      <div aria-hidden="true">
        <header className="app-header">
          <div className="header-inner">
            <div className="brand-row">
              <SkeletonBlock className="skeleton-logo skeleton-on-dark" />
              <div className="skeleton-brand-copy">
                <SkeletonBlock className="skeleton-brand-name skeleton-on-dark" />
                <SkeletonBlock className="skeleton-brand-subtitle skeleton-on-dark" />
              </div>
              <SkeletonBlock className="skeleton-rate skeleton-on-dark" />
            </div>
            <div className="skeleton-month-nav">
              <SkeletonBlock className="skeleton-nav-button skeleton-on-dark" />
              <SkeletonBlock className="skeleton-month-label skeleton-on-dark" />
              <SkeletonBlock className="skeleton-nav-button skeleton-on-dark" />
            </div>
          </div>
        </header>

        <main className="page-content">
          <section className="household-bar panel">
            <div className="household-select-wrap">
              <SkeletonBlock className="skeleton-house-icon" />
              <div className="skeleton-household-copy">
                <SkeletonBlock className="skeleton-house-label" />
                <SkeletonBlock className="skeleton-house-name" />
              </div>
            </div>
            <div className="skeleton-household-actions">
              <SkeletonBlock className="skeleton-cloud-status" />
              <SkeletonBlock className="skeleton-action-button" />
              <SkeletonBlock className="skeleton-action-button skeleton-signout" />
            </div>
          </section>

          <section className="stats-grid">
            {Array.from({ length: 4 }, (_, index) => (
              <div className="stat-card" key={`stat-${index}`}>
                <SkeletonBlock className="skeleton-stat-label" />
                <SkeletonBlock className="skeleton-stat-value" />
              </div>
            ))}
          </section>

          <section className="content-grid">
            <div className="content-column">
              <section className="panel skeleton-content-card">
                <div className="skeleton-card-heading">
                  <SkeletonBlock className="skeleton-eyebrow" />
                  <SkeletonBlock className="skeleton-title" />
                </div>
                <SkeletonBlock className="skeleton-cycle-total" />
                <div className="skeleton-details">
                  <SkeletonBlock />
                  <SkeletonBlock />
                  <SkeletonBlock />
                </div>
              </section>
              <section className="panel skeleton-content-card">
                <div className="skeleton-card-heading">
                  <SkeletonBlock className="skeleton-eyebrow" />
                  <SkeletonBlock className="skeleton-title" />
                </div>
                <SkeletonBlock className="skeleton-input" />
                <SkeletonBlock className="skeleton-input" />
                <SkeletonBlock className="skeleton-input" />
                <SkeletonBlock className="skeleton-submit" />
              </section>
            </div>

            <div className="content-column">
              <section className="panel skeleton-content-card">
                <div className="skeleton-card-heading">
                  <SkeletonBlock className="skeleton-eyebrow" />
                  <SkeletonBlock className="skeleton-title" />
                </div>
                <SkeletonBlock className="skeleton-summary-row" />
                <SkeletonBlock className="skeleton-summary-row" />
                <SkeletonBlock className="skeleton-summary-row" />
                <SkeletonBlock className="skeleton-summary-row" />
              </section>
              <section className="panel skeleton-content-card">
                <div className="skeleton-card-heading">
                  <SkeletonBlock className="skeleton-eyebrow" />
                  <SkeletonBlock className="skeleton-title" />
                </div>
                <div className="skeleton-settings">
                  <SkeletonBlock className="skeleton-input" />
                  <SkeletonBlock className="skeleton-input" />
                </div>
                <SkeletonBlock className="skeleton-action-row" />
              </section>
            </div>
          </section>

          <section className="panel calendar-panel skeleton-calendar">
            <div className="skeleton-card-heading">
              <SkeletonBlock className="skeleton-eyebrow" />
              <SkeletonBlock className="skeleton-title" />
            </div>
            <div className="skeleton-calendar-grid">
              {Array.from({ length: 42 }, (_, index) => (
                <SkeletonBlock
                  className={index < 7 ? "skeleton-weekday" : "skeleton-day"}
                  key={`calendar-${index}`}
                />
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
