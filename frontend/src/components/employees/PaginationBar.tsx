interface PaginationBarProps {
  page: number;
  totalPages: number;
  totalElements: number;
  size: number;
  onPageChange: (newPage: number) => void;
  onSizeChange: (newSize: number) => void;
  disabled?: boolean;
}

const PAGE_SIZES = [5, 10, 20, 50];

export function PaginationBar({
  page,
  totalPages,
  totalElements,
  size,
  onPageChange,
  onSizeChange,
  disabled = false,
}: PaginationBarProps) {
  if (totalElements === 0) return null;

  const startItem = page * size + 1;
  const endItem = Math.min((page + 1) * size, totalElements);

  return (
    <div className="pagination-bar">
      <div className="pagination-bar__info">
        Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{" "}
        <strong>{totalElements}</strong> employees
      </div>

      <div className="pagination-bar__controls">
        <label className="page-size-label">
          <span>Rows:</span>
          <select
            className="select select--sm"
            value={size}
            onChange={(e) => onSizeChange(Number(e.target.value))}
            disabled={disabled}
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 0}
        >
          Previous
        </button>

        <span className="page-indicator">
          Page <strong>{page + 1}</strong> of{" "}
          <strong>{Math.max(totalPages, 1)}</strong>
        </span>

        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page + 1 >= totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}
