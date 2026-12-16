import React from "react";

interface ConfirmDeactivateModalProps {
  isOpen: boolean;
  employeeName: string;
  employeeCode: string;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDeactivateModal: React.FC<ConfirmDeactivateModalProps> = ({
  isOpen,
  employeeName,
  employeeCode,
  isSubmitting = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deactivate-modal-title"
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 40, 86, 0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 50,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          boxShadow: "0 16px 32px rgba(0, 40, 86, 0.16)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "4px",
            backgroundColor: "#002856",
          }}
        />
        <div style={{ padding: "20px 24px" }}>
          <h2
            id="deactivate-modal-title"
            style={{
              margin: "0 0 8px",
              fontSize: "18px",
              fontWeight: 600,
              color: "#002856",
            }}
          >
            Confirm Employee Deactivation
          </h2>
          <p
            style={{
              margin: "0 0 20px",
              fontSize: "14px",
              lineHeight: 1.5,
              color: "#475569",
            }}
          >
            Are you sure you want to mark{" "}
            <strong style={{ color: "#0f172a" }}>{employeeName}</strong> (
            {employeeCode}) as <strong>INACTIVE</strong>? You can review or
            reactivate the record later if needed.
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
              onClick={onCancel}
              disabled={isSubmitting}
              style={{
                padding: "8px 14px",
                fontSize: "13px",
                fontWeight: 500,
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#334155",
                cursor: isSubmitting ? "not-allowed" : "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isSubmitting}
              style={{
                padding: "8px 14px",
                fontSize: "13px",
                fontWeight: 600,
                borderRadius: "6px",
                border: "1px solid #b91c1c",
                backgroundColor: "#b91c1c",
                color: "#ffffff",
                cursor: isSubmitting ? "not-allowed" : "pointer",
                opacity: isSubmitting ? 0.7 : 1,
              }}
            >
              {isSubmitting ? "Deactivating..." : "Confirm Deactivate"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
