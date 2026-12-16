interface TopBarProps {
  onLogout: () => void;
  onRefresh: () => void;
  loading?: boolean;
}

export function TopBar({
  onLogout,
  onRefresh,
  loading = false,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar__brand">
        <h1 className="topbar__title">Employee Directory</h1>
        <p className="topbar__subtitle">
          Manage employee records, statuses, search, sorting, and pagination
        </p>
      </div>

      <div className="topbar__actions">
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={onRefresh}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>

        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={onLogout}
        >
          Sign Out
        </button>
      </div>
    </header>
  );
}
