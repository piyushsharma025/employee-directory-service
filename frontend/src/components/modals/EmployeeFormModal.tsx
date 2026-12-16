import { useEffect, useState } from "react";
import type {
  Employee,
  EmployeeRequest,
  EmployeeStatus,
} from "../../types/employee";

interface EmployeeFormModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialEmployee: Employee | null;
  departments: string[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (
    payload: EmployeeRequest,
    targetEmployeeId?: string
  ) => Promise<{
    ok: boolean;
    message?: string;
    fieldErrors?: Record<string, string>;
  }>;
}

const DEFAULT_DEPARTMENTS = [
  "Engineering",
  "Product",
  "Design",
  "HR",
  "Operations",
  "Finance",
  "Marketing",
  "Sales",
  "Platform",
];

const CUSTOM_OPTION = "__CUSTOM__";

const EMPTY_FORM: EmployeeRequest = {
  employeeId: "",
  firstName: "",
  lastName: "",
  email: "",
  department: "",
  dateOfJoining: "",
  status: "ACTIVE",
};

export function EmployeeFormModal({
  isOpen,
  mode,
  initialEmployee,
  departments,
  saving,
  onClose,
  onSubmit,
}: EmployeeFormModalProps) {
  const [form, setForm] = useState<EmployeeRequest>(EMPTY_FORM);
  const [useCustomDept, setUseCustomDept] = useState<boolean>(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string>("");

  const deptOptions = Array.from(
    new Set(
      [...DEFAULT_DEPARTMENTS, ...departments]
        .map((d) => (d || "").trim())
        .filter(Boolean)
    )
  );

  useEffect(() => {
    if (!isOpen) return;

    if (mode === "edit" && initialEmployee) {
      const existingDept = (initialEmployee.department || "").trim();
      const isKnown = deptOptions.includes(existingDept);
      setForm({
        employeeId: initialEmployee.employeeId || "",
        firstName: initialEmployee.firstName || "",
        lastName: initialEmployee.lastName || "",
        email: initialEmployee.email || "",
        department: existingDept,
        dateOfJoining: initialEmployee.dateOfJoining || "",
        status:
          (initialEmployee.status || "").toUpperCase() === "INACTIVE"
            ? "INACTIVE"
            : "ACTIVE",
      });
      setUseCustomDept(Boolean(existingDept) && !isKnown);
    } else {
      const defaultDept = deptOptions[0] || "Engineering";
      setForm({
        ...EMPTY_FORM,
        department: defaultDept,
      });
      setUseCustomDept(false);
    }
    setErrors({});
    setServerError("");
  }, [isOpen, mode, initialEmployee, departments]);

  if (!isOpen) return null;

  const validateClient = (): Record<string, string> => {
    const nextErrors: Record<string, string> = {};
    if (!form.employeeId.trim()) {
      nextErrors.employeeId = "Employee ID is required.";
    }
    if (!form.firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    }
    if (!form.lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!form.department.trim()) {
      nextErrors.department = "Department is required.";
    }
    if (!form.dateOfJoining.trim()) {
      nextErrors.dateOfJoining = "Date of joining is required.";
    }
    return nextErrors;
  };

  const handleChange = (
    field: keyof EmployeeRequest,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === "status" ? (value as EmployeeStatus) : value,
    }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    if (serverError) setServerError("");
  };

  const handleSelectDepartment = (val: string) => {
    if (val === CUSTOM_OPTION) {
      setUseCustomDept(true);
      handleChange("department", "");
    } else {
      setUseCustomDept(false);
      handleChange("department", val);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    const payload: EmployeeRequest = {
      employeeId: form.employeeId.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
      dateOfJoining: form.dateOfJoining.trim(),
      status: form.status,
    };

    const result = await onSubmit(payload, initialEmployee?.employeeId);
    if (result.ok) {
      onClose();
    } else {
      setServerError(result.message || "Could not save employee.");
      if (result.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...result.fieldErrors }));
      }
    }
  };

  const selectedDeptValue = useCustomDept
    ? CUSTOM_OPTION
    : deptOptions.includes(form.department)
    ? form.department
    : deptOptions[0] || "";

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-card__header">
          <h3>
            {mode === "create" ? "Add Employee" : "Edit Employee"}
          </h3>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="modal-form" noValidate>
          {serverError && (
            <div className="form-alert" role="alert">
              {serverError}
            </div>
          )}

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="employeeId">Employee ID *</label>
              <input
                id="employeeId"
                type="text"
                className="input"
                value={form.employeeId}
                onChange={(e) => handleChange("employeeId", e.target.value)}
                disabled={saving || mode === "edit"}
                placeholder="e.g. EMP-101"
              />
              {errors.employeeId && (
                <span className="field-error">{errors.employeeId}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="status">Status *</label>
              <select
                id="status"
                className="select"
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
                disabled={saving}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
              {errors.status && (
                <span className="field-error">{errors.status}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="firstName">First Name *</label>
              <input
                id="firstName"
                type="text"
                className="input"
                value={form.firstName}
                onChange={(e) => handleChange("firstName", e.target.value)}
                disabled={saving}
                placeholder="First name"
              />
              {errors.firstName && (
                <span className="field-error">{errors.firstName}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="lastName">Last Name *</label>
              <input
                id="lastName"
                type="text"
                className="input"
                value={form.lastName}
                onChange={(e) => handleChange("lastName", e.target.value)}
                disabled={saving}
                placeholder="Last name"
              />
              {errors.lastName && (
                <span className="field-error">{errors.lastName}</span>
              )}
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                disabled={saving}
                placeholder="name@company.com"
              />
              {errors.email && (
                <span className="field-error">{errors.email}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="department">Department *</label>
              <select
                id="department"
                className="select"
                value={selectedDeptValue}
                onChange={(e) => handleSelectDepartment(e.target.value)}
                disabled={saving}
              >
                {deptOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
                <option value={CUSTOM_OPTION}>+ Other (Custom)</option>
              </select>
              {useCustomDept && (
                <input
                  type="text"
                  className="input"
                  style={{ marginTop: "8px" }}
                  value={form.department}
                  onChange={(e) => handleChange("department", e.target.value)}
                  disabled={saving}
                  placeholder="Enter custom department name"
                />
              )}
              {errors.department && (
                <span className="field-error">{errors.department}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="dateOfJoining">Date of Joining *</label>
              <input
                id="dateOfJoining"
                type="date"
                className="input"
                value={form.dateOfJoining}
                onChange={(e) => handleChange("dateOfJoining", e.target.value)}
                disabled={saving}
              />
              {errors.dateOfJoining && (
                <span className="field-error">{errors.dateOfJoining}</span>
              )}
            </div>
          </div>

          <div className="modal-card__footer">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : mode === "create"
                ? "Create Employee"
                : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
