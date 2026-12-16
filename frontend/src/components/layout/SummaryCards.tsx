interface SummaryCardsProps {
  totalElements: number;
  pageCount: number;
  activeCount: number;
  inactiveCount: number;
}

export function SummaryCards({
  totalElements,
  pageCount,
  activeCount,
  inactiveCount,
}: SummaryCardsProps) {
  return (
    <section className="summary-grid" aria-label="Directory summary">
      <div className="summary-card">
        <span className="summary-card__label">Total Matching</span>
        <strong className="summary-card__value">{totalElements}</strong>
      </div>

      <div className="summary-card">
        <span className="summary-card__label">Active (Current Page)</span>
        <strong className="summary-card__value summary-card__value--active">
          {activeCount}
        </strong>
      </div>

      <div className="summary-card">
        <span className="summary-card__label">Inactive (Current Page)</span>
        <strong className="summary-card__value summary-card__value--inactive">
          {inactiveCount}
        </strong>
      </div>

      <div className="summary-card">
        <span className="summary-card__label">Rows on Page</span>
        <strong className="summary-card__value">{pageCount}</strong>
      </div>
    </section>
  );
}
