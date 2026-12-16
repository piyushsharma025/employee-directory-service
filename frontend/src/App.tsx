import { useCallback, useEffect, useMemo, useState } from "react";
import {
  canManageEmployees,
  clearAuthTokens,
  getAccessToken,
  setSessionExpiredHandler,
} from "./api/client";
import { LoginPage } from "./components/auth/LoginPage";
import { TopBar } from "./components/layout/TopBar";
import { SummaryCards } from "./components/layout/SummaryCards";
import { FilterToolbar } from "./components/employees/FilterToolbar";
import { EmployeeTable } from "./components/employees/EmployeeTable";
import { PaginationBar } from "./components/employees/PaginationBar";
import { EmployeeFormModal } from "./components/modals/EmployeeFormModal";
import { DeactivateModal } from "./components/modals/DeactivateModal";
import { ToastBanner } from "./components/feedback/ToastBanner";
import { useDebounce } from "./hooks/useDebounce";
import { useEmployees } from "./hooks/useEmployees";
import type {
  Employee,
  EmployeeRequest,
  EmployeeSortField,
  SortDirection,
  ToastMessage,
} from "./types/employee";
import "./styles/theme.css";

const DEFAULT_DEPARTMENTS = [
  "Engineering",
  "Product",
  "Design",
  "Human Resources",
  "Finance",
  "Operations",
];

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(getAccessToken())
  );
  const [sessionNotice, setSessionNotice] = useState<string>("");

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 600);

  const [department, setDepartment] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [sortBy, setSortBy] = useState<EmployeeSortField>("employeeId");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [formModalState, setFormModalState] = useState<{
    isOpen: boolean;
    mode: "create" | "edit";
    employee: Employee | null;
  }>({ isOpen: false, mode: "create", employee: null });

  const [deactivateTarget, setDeactivateTarget] = useState<Employee | null>(
    null
  );

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setIsAuthenticated(false);
      setSessionNotice("Your session expired. Please sign in again.");
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  const notify = useCallback((type: "success" | "error", text: string) => {
    setToast({
      id: `${Date.now()}-${Math.random()}`,
      type,
      text,
    });
  }, []);

  const canWrite = useMemo(
    () => (isAuthenticated ? canManageEmployees() : false),
    [isAuthenticated]
  );

  const {
    employees,
    totalElements,
    totalPages,
    loading,
    saving,
    error,
    reload,
    handleCreate,
    handleUpdate,
    handleDeactivate,
  } = useEmployees({
    enabled: isAuthenticated,
    search: debouncedSearch,
    department,
    status,
    page,
    size,
    sortBy,
    sortDir,
    onNotify: notify,
  });

  const departments = useMemo(() => {
    const fromData = employees.map((e) => e.department).filter(Boolean);
    return Array.from(new Set([...DEFAULT_DEPARTMENTS, ...fromData])).sort();
  }, [employees]);

  const activeCount = useMemo(
    () =>
      employees.filter((e) => (e.status || "").toUpperCase() === "ACTIVE")
        .length,
    [employees]
  );

  const inactiveCount = useMemo(
    () =>
      employees.filter((e) => (e.status || "").toUpperCase() === "INACTIVE")
        .length,
    [employees]
  );

  const hasActiveFilters =
    Boolean(searchInput.trim()) || department !== "ALL" || status !== "ALL";

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(0);
  };

  const handleDepartmentChange = (value: string) => {
    setDepartment(value);
    setPage(0);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(0);
  };

  const handleSizeChange = (newSize: number) => {
    setSize(newSize);
    setPage(0);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setDepartment("ALL");
    setStatus("ALL");
    setPage(0);
  };

  const handleSort = (field: EmployeeSortField) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("asc");
    }
    setPage(0);
  };

  const openCreateModal = () => {
    if (!canWrite) return;
    setFormModalState({ isOpen: true, mode: "create", employee: null });
  };

  const openEditModal = (employee: Employee) => {
    if (!canWrite) return;
    setFormModalState({ isOpen: true, mode: "edit", employee });
  };

  const closeFormModal = () => {
    if (saving) return;
    setFormModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleFormSubmit = async (
    payload: EmployeeRequest,
    targetEmployeeId?: string
  ) => {
    if (!canWrite) {
      return {
        ok: false as const,
        message: "You don't have permission to perform this action",
        fieldErrors: {},
      };
    }
    if (formModalState.mode === "create") {
      return handleCreate(payload);
    }
    return handleUpdate(targetEmployeeId || payload.employeeId, payload);
  };

  const handleLoginSuccess = () => {
    setSessionNotice("");
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    clearAuthTokens();
    setIsAuthenticated(false);
    setSessionNotice("Signed out.");
  };

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        sessionNotice={sessionNotice}
      />
    );
  }

  return (
    <div className="app-shell">
      <div className="container">
        <TopBar
          onLogout={handleLogout}
          onRefresh={reload}
          loading={loading}
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <SummaryCards
          totalElements={totalElements}
          pageCount={employees.length}
          activeCount={activeCount}
          inactiveCount={inactiveCount}
        />

        <FilterToolbar
          search={searchInput}
          onSearchChange={handleSearchChange}
          department={department}
          onDepartmentChange={handleDepartmentChange}
          departments={departments}
          status={status}
          onStatusChange={handleStatusChange}
          onAddClick={openCreateModal}
          canWrite={canWrite}
          disabled={loading || saving}
        />

        {error && (
          <div className="error-banner" role="alert">
            <div>
              <strong>Error:</strong> {error}
            </div>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={reload}
            >
              Retry
            </button>
          </div>
        )}

        <EmployeeTable
          employees={employees}
          loading={loading}
          saving={saving}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
          onEdit={openEditModal}
          onDeactivate={(emp) => {
            if (!canWrite) return;
            setDeactivateTarget(emp);
          }}
          canWrite={canWrite}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />

        <PaginationBar
          page={page}
          totalPages={totalPages}
          totalElements={totalElements}
          size={size}
          onPageChange={setPage}
          onSizeChange={handleSizeChange}
          disabled={loading || saving}
        />
      </div>

      <EmployeeFormModal
        isOpen={formModalState.isOpen}
        mode={formModalState.mode}
        initialEmployee={formModalState.employee}
        departments={departments}
        saving={saving}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
      />

      <DeactivateModal
        employee={deactivateTarget}
        saving={saving}
        onClose={() => {
          if (!saving) setDeactivateTarget(null);
        }}
        onConfirm={handleDeactivate}
      />
    </div>
  );
}

export default App;
