import type { Employee } from "../../types/employee";

interface DeactivateModalProps {
  employee: Employee | null;
  saving?: boolean;
  onClose: () => void;
  onConfirm: (employee: Employee) => Promise<{ ok?: boolean } | unknown> | unknown;
}

export function DeactivateModal({
  employee,
  saving = false,
  onClose,
  onConfirm,
}: DeactivateModalProps) {
  if (!employee) return null;

  const handleConfirmClick = async () => {
    const result = (await onConfirm(employee)) as { ok?: boolean } | undefined;
    if (result?.ok !== false) {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deactivate-modal-title"
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 40, 86, 0.48)",
        backdropFilter: "blur(2px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 9999,
      }}
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "430px",
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          boxShadow: "0 20px 40px rgba(0, 40, 86, 0.22)",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            backgroundColor: "#002856",
            color: "#ffffff",
            padding: "12px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2
            id="deactivate-modal-title"
            style={{
              margin: 0,
              fontSize: "16px",
              fontWeight: 600,
              color: "#ffffff",
            }}
          >
            Deactivate Employee
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            style={{
              border: "none",
              background: "transparent",
              color: "#ffffff",
              fontSize: "18px",
              lineHeight: 1,
              cursor: saving ? "not-allowed" : "pointer",
            }}
          >
            ×
          </button>
        </div>

        <div style={{ padding: "20px" }}>
          <p
            style={{
              margin: "0 0 8px",
              fontSize: "14px",
              lineHeight: 1.5,
              color: "#0f172a",
            }}
          >
            Are you sure you want to mark{" "}
            <strong>{employee.fullName}</strong> ({employee.employeeId}) as{" "}
            <strong>INACTIVE</strong>?
          </p>
          <p
            style={{
              margin: "0 0 20px",
              fontSize: "13px",
              lineHeight: 1.45,
              color: "#475569",
            }}
          >
            The employee record and history will be preserved.
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
            }}
          >
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={handleConfirmClick}
              disabled={saving}
              style={{
                backgroundColor: "#b91c1c",
                borderColor: "#b91c1c",
                color: "#ffffff",
              }}
            >
              {saving ? "Deactivating..." : "Confirm Deactivate"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
