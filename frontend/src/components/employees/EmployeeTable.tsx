import type {
  Employee,
  EmployeeSortField,
  SortDirection,
} from "../../types/employee";

const PERMISSION_DENIED_MESSAGE =
  "You don't have permission to perform this action";

interface EmployeeTableProps {
  employees: Employee[];
  loading: boolean;
  saving: boolean;
  sortBy: EmployeeSortField;
  sortDir: SortDirection;
  onSort: (field: EmployeeSortField) => void;
  onEdit: (employee: Employee) => void;
  onDeactivate: (employee: Employee) => void;
  canWrite?: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function EmployeeTable({
  employees,
  loading,
  saving,
  sortBy,
  sortDir,
  onSort,
  onEdit,
  onDeactivate,
  canWrite = true,
  hasActiveFilters,
  onResetFilters,
}: EmployeeTableProps) {
  const isActionBlocked = !canWrite;

  const renderSortIndicator = (field: EmployeeSortField) => {
    if (sortBy !== field) return null;
    return <span className="sort-arrow">{sortDir === "asc" ? "▴" : "▾"}</span>;
  };

  const getFullName = (emp: Employee) =>
    emp.fullName?.trim() || `${emp.firstName} ${emp.lastName}`.trim();

  return (
    <div className="table-card">
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>
                <button
                  type="button"
                  className="sort-btn"
                  onClick={() => onSort("employeeId")}
                  disabled={loading || saving}
                >
                  Employee ID {renderSortIndicator("employeeId")}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  className="sort-btn"
                  onClick={() => onSort("fullName")}
                  disabled={loading || saving}
                >
                  Full Name {renderSortIndicator("fullName")}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  className="sort-btn"
                  onClick={() => onSort("email")}
                  disabled={loading || saving}
                >
                  Email {renderSortIndicator("email")}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  className="sort-btn"
                  onClick={() => onSort("department")}
                  disabled={loading || saving}
                >
                  Department {renderSortIndicator("department")}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  className="sort-btn"
                  onClick={() => onSort("dateOfJoining")}
                  disabled={loading || saving}
                >
                  Date of Joining {renderSortIndicator("dateOfJoining")}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  className="sort-btn"
                  onClick={() => onSort("status")}
                  disabled={loading || saving}
                >
                  Status {renderSortIndicator("status")}
                </button>
              </th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="table-empty">
                  Loading employees...
                </td>
              </tr>
            ) : employees.length === 0 ? (
              <tr>
                <td colSpan={7} className="table-empty-cell">
                  <div className="empty-state">
                    <div className="empty-state__icon" aria-hidden="true">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" />
                        <path d="M8.5 11h5" />
                      </svg>
                    </div>
                    <p className="empty-state__title">
                      {hasActiveFilters
                        ? "No matching employees found"
                        : "No employee records yet"}
                    </p>
                    <p className="empty-state__desc">
                      {hasActiveFilters
                        ? "No employees match your current search query or selected filters. Try adjusting or resetting them."
                        : "There are currently no employee records in the directory."}
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm empty-state__btn"
                        onClick={onResetFilters}
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              employees.map((emp) => {
                const normalizedStatus = (emp.status || "").toUpperCase();
                const isInactive = normalizedStatus === "INACTIVE";

                return (
                  <tr key={emp.employeeId}>
                    <td className="mono">{emp.employeeId}</td>
                    <td>{getFullName(emp)}</td>
                    <td>{emp.email}</td>
                    <td>{emp.department}</td>
                    <td className="mono">{emp.dateOfJoining}</td>
                    <td>
                      <span
                        className={`badge ${
                          isInactive ? "badge--inactive" : "badge--active"
                        }`}
                      >
                        {normalizedStatus || "ACTIVE"}
                      </span>
                    </td>
                    <td className="actions-col">
                      <div className="row-actions">
                        <span
                          className={isActionBlocked ? "perm-guard-wrap" : undefined}
                          title={
                            isActionBlocked ? PERMISSION_DENIED_MESSAGE : undefined
                          }
                          data-perm-msg={
                            isActionBlocked ? PERMISSION_DENIED_MESSAGE : undefined
                          }
                        >
                          <button
                            type="button"
                            className={`btn btn--secondary btn--sm ${
                              isActionBlocked ? "btn--perm-disabled" : ""
                            }`}
                            onClick={() => {
                              if (isActionBlocked || loading || saving) return;
                              onEdit(emp);
                            }}
                            aria-disabled={isActionBlocked || loading || saving}
                            disabled={loading || saving}
                          >
                            Edit
                          </button>
                        </span>

                        <span
                          className={isActionBlocked ? "perm-guard-wrap" : undefined}
                          title={
                            isActionBlocked ? PERMISSION_DENIED_MESSAGE : undefined
                          }
                          data-perm-msg={
                            isActionBlocked ? PERMISSION_DENIED_MESSAGE : undefined
                          }
                        >
                          <button
                            type="button"
                            className={`btn btn--danger btn--sm ${
                              isActionBlocked ? "btn--perm-disabled" : ""
                            }`}
                            onClick={() => {
                              if (isActionBlocked || isInactive || loading || saving) {
                                return;
                              }
                              onDeactivate(emp);
                            }}
                            aria-disabled={
                              isActionBlocked || isInactive || loading || saving
                            }
                            disabled={isInactive || loading || saving}
                          >
                            Deactivate
                          </button>
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
