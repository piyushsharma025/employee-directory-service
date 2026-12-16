interface EmptyStateProps {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function EmptyState({
  hasActiveFilters,
  onResetFilters,
}: EmptyStateProps) {
  return (
    <div className="empty-state">
      <p className="empty-state__title">No matching employees found</p>
      <p className="empty-state__subtitle">
        {hasActiveFilters
          ? "Try adjusting your search query or department and status filters."
          : "There are currently no employees in the directory."}
      </p>
      {hasActiveFilters && (
        <button
          type="button"
          className="btn btn--secondary"
          onClick={onResetFilters}
        >
          Reset Filters
        </button>
      )}
    </div>
  );
}
