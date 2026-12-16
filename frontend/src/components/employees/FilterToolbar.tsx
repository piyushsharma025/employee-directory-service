const PERMISSION_DENIED_MESSAGE =
  "You don't have permission to perform this action";

interface FilterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  department: string;
  onDepartmentChange: (value: string) => void;
  departments: string[];
  status: string;
  onStatusChange: (value: string) => void;
  onAddClick: () => void;
  canWrite?: boolean;
  disabled?: boolean;
}

export function FilterToolbar({
  search,
  onSearchChange,
  department,
  onDepartmentChange,
  departments,
  status,
  onStatusChange,
  onAddClick,
  canWrite = true,
  disabled = false,
}: FilterToolbarProps) {
  const isActionBlocked = !canWrite;

  return (
    <div className="toolbar">
      <div className="toolbar__filters">
        <input
          type="search"
          className="input"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search employees"
        />

        <select
          className="select"
          value={department}
          onChange={(e) => onDepartmentChange(e.target.value)}
          disabled={disabled}
          aria-label="Filter by department"
        >
          <option value="ALL">All Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          disabled={disabled}
          aria-label="Filter by status"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
      </div>

      <span
        className={isActionBlocked ? "perm-guard-wrap" : undefined}
        title={isActionBlocked ? PERMISSION_DENIED_MESSAGE : undefined}
        data-perm-msg={isActionBlocked ? PERMISSION_DENIED_MESSAGE : undefined}
      >
        <button
          type="button"
          className={`btn btn--primary ${isActionBlocked ? "btn--perm-disabled" : ""}`}
          onClick={() => {
            if (isActionBlocked || disabled) return;
            onAddClick();
          }}
          aria-disabled={isActionBlocked || disabled}
          disabled={disabled}
        >
          + Add Employee
        </button>
      </span>
    </div>
  );
}
