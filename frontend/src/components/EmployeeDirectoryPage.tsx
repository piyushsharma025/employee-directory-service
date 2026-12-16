import React, { useState } from "react";
import { ConfirmDeactivateModal } from "./ConfirmDeactivateModal";

export interface EmployeeRecord {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  department: string;
  dateOfJoining: string;
  status: "ACTIVE" | "INACTIVE";
}

interface EmployeeDirectoryPageProps {
  employees: EmployeeRecord[];
  isAdmin: boolean;
  onRefresh: () => void;
  onSignOut: () => void;
  onAddClick: () => void;
  onEditClick: (employee: EmployeeRecord) => void;
  onDeactivateEmployee: (employee: EmployeeRecord) => Promise<void>;
}

export const EmployeeDirectoryPage: React.FC<EmployeeDirectoryPageProps> = ({
  employees,
  isAdmin,
  onRefresh,
  onSignOut,
  onAddClick,
  onEditClick,
  onDeactivateEmployee,
}) => {
  const [pendingDeactivate, setPendingDeactivate] =
    useState<EmployeeRecord | null>(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const activeCount = employees.filter((e) => e.status === "ACTIVE").length;
  const inactiveCount = employees.filter((e) => e.status === "INACTIVE").length;

  const handleConfirmDeactivate = async () => {
    if (!pendingDeactivate) return;
    setIsDeactivating(true);
    try {
      await onDeactivateEmployee(pendingDeactivate);
      setPendingDeactivate(null);
    } finally {
      setIsDeactivating(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f7fa" }}>
      <header
        style={{
          backgroundColor: "#002856",
          color: "#ffffff",
          borderBottom: "1px solid #001d3d",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "14px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{
                fontSize: "18px",
                fontWeight: 700,
                letterSpacing: "-0.01em",
              }}
            >
              Employee Directory
            </span>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 600,
                padding: "2px 8px",
                borderRadius: "999px",
                backgroundColor: "rgba(255, 255, 255, 0.14)",
                color: "#e2e8f0",
              }}
            >
              {isAdmin ? "ADMIN" : "VIEWER"}
            </span>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={onRefresh}
              style={{
                padding: "6px 12px",
                fontSize: "13px",
                fontWeight: 500,
                borderRadius: "6px",
                border: "1px solid rgba(255, 255, 255, 0.25)",
                backgroundColor: "transparent",
                color: "#ffffff",
                cursor: "pointer",
              }}
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={onSignOut}
              style={{
                padding: "6px 12px",
                fontSize: "13px",
                fontWeight: 500,
                borderRadius: "6px",
                border: "1px solid #ffffff",
                backgroundColor: "#ffffff",
                color: "#002856",
                cursor: "pointer",
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "14px",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "16px 18px",
            }}
          >
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              Total Matching
            </div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: "#002856",
                marginTop: "4px",
              }}
            >
              {employees.length}
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "16px 18px",
            }}
          >
            <div style={{ fontSize: "12px", color: "#64748b" }}>Active</div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: "#15803d",
                marginTop: "4px",
              }}
            >
              {activeCount}
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "16px 18px",
            }}
          >
            <div style={{ fontSize: "12px", color: "#64748b" }}>Inactive</div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: "#b91c1c",
                marginTop: "4px",
              }}
            >
              {inactiveCount}
            </div>
          </div>
        </section>

        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "13px", color: "#475569" }}>
            Manage employee records and status transitions
          </span>
          {isAdmin && (
            <button
              type="button"
              onClick={onAddClick}
              style={{
                padding: "8px 14px",
                fontSize: "13px",
                fontWeight: 600,
                borderRadius: "6px",
                border: "1px solid #002856",
                backgroundColor: "#002856",
                color: "#ffffff",
                cursor: "pointer",
              }}
            >
              + Add Employee
            </button>
          )}
        </div>

        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            overflowX: "auto",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "14px",
            }}
          >
            <thead>
              <tr
                style={{
                  backgroundColor: "#002856",
                  color: "#ffffff",
                  textAlign: "left",
                }}
              >
                <th style={{ padding: "12px 16px" }}>Employee ID</th>
                <th style={{ padding: "12px 16px" }}>Full Name</th>
                <th style={{ padding: "12px 16px" }}>Email</th>
                <th style={{ padding: "12px 16px" }}>Department</th>
                <th style={{ padding: "12px 16px" }}>Date of Joining</th>
                <th style={{ padding: "12px 16px" }}>Status</th>
                <th style={{ padding: "12px 16px", textAlign: "right" }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => {
                const isActive = emp.status === "ACTIVE";
                return (
                  <tr
                    key={emp.id}
                    style={{ borderTop: "1px solid #e2e8f0" }}
                  >
                    <td style={{ padding: "12px 16px", fontWeight: 500 }}>
                      {emp.employeeCode}
                    </td>
                    <td style={{ padding: "12px 16px" }}>{emp.fullName}</td>
                    <td style={{ padding: "12px 16px", color: "#475569" }}>
                      {emp.email}
                    </td>
                    <td style={{ padding: "12px 16px" }}>{emp.department}</td>
                    <td style={{ padding: "12px 16px" }}>{emp.dateOfJoining}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          padding: "3px 8px",
                          borderRadius: "999px",
                          backgroundColor: isActive ? "#f0fdf4" : "#fef2f2",
                          color: isActive ? "#15803d" : "#b91c1c",
                        }}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        textAlign: "right",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onEditClick(emp)}
                        style={{
                          padding: "5px 10px",
                          fontSize: "12px",
                          borderRadius: "5px",
                          border: "1px solid #cbd5e1",
                          backgroundColor: "#ffffff",
                          color: "#0f172a",
                          marginRight: "8px",
                          cursor: "pointer",
                        }}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={!isAdmin || !isActive}
                        onClick={() => setPendingDeactivate(emp)}
                        style={{
                          padding: "5px 10px",
                          fontSize: "12px",
                          borderRadius: "5px",
                          border: "1px solid #fecaca",
                          backgroundColor: "#fef2f2",
                          color: "#b91c1c",
                          opacity: !isAdmin || !isActive ? 0.45 : 1,
                          cursor:
                            !isAdmin || !isActive ? "not-allowed" : "pointer",
                        }}
                      >
                        Deactivate
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>

      <ConfirmDeactivateModal
        isOpen={pendingDeactivate !== null}
        employeeName={pendingDeactivate?.fullName ?? ""}
        employeeCode={pendingDeactivate?.employeeCode ?? ""}
        isSubmitting={isDeactivating}
        onCancel={() => setPendingDeactivate(null)}
        onConfirm={handleConfirmDeactivate}
      />
    </div>
  );
};
