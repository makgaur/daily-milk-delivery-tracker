import { Card } from "@/components/motion/card";

function SkeletonBlock({ className = "" }: { className?: string }) {
  return <span className={`skeleton-block ${className}`} />;
}

export function AppSkeleton() {
  return (
    <div className="app-shell skeleton-page" aria-busy="true">
      <p className="sr-only" role="status">
        Loading MilkLog and household records…
      </p>
      <aside className="skeleton-sidebar" aria-hidden="true">
        <div className="auth-brand">
          <SkeletonBlock className="skeleton-logo" />
          <SkeletonBlock className="skeleton-brand-name" />
        </div>
        <div className="skeleton-nav">
          {Array.from({ length: 4 }, (_, index) => (
            <SkeletonBlock className="skeleton-nav-item" key={index} />
          ))}
        </div>
        <SkeletonBlock className="skeleton-household" />
      </aside>
      <main className="main-content">
        <header className="app-header skeleton-header">
          <SkeletonBlock className="skeleton-title" />
          <SkeletonBlock className="skeleton-status" />
        </header>
        <div className="page-content">
          <section className="stats-grid" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <Card className="stat-card" key={`stat-${index}`}>
                <SkeletonBlock className="skeleton-stat-label" />
                <SkeletonBlock className="skeleton-stat-value" />
              </Card>
            ))}
          </section>
          <section className="skeleton-content-grid" aria-hidden="true">
            <Card className="panel skeleton-content-card">
              <SkeletonBlock className="skeleton-card-title" />
              <SkeletonBlock className="skeleton-summary-row" />
              <SkeletonBlock className="skeleton-summary-row" />
              <SkeletonBlock className="skeleton-input" />
              <SkeletonBlock className="skeleton-input" />
            </Card>
            <Card className="panel skeleton-content-card">
              <SkeletonBlock className="skeleton-card-title" />
              <SkeletonBlock className="skeleton-input" />
              <SkeletonBlock className="skeleton-input" />
              <SkeletonBlock className="skeleton-input" />
            </Card>
          </section>
          <Card className="panel skeleton-calendar">
            <SkeletonBlock className="skeleton-card-title" />
            <div className="skeleton-calendar-grid">
              {Array.from({ length: 35 }, (_, index) => (
                <SkeletonBlock
                  className={index < 7 ? "skeleton-weekday" : "skeleton-day"}
                  key={`calendar-${index}`}
                />
              ))}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
