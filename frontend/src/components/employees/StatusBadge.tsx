interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const isActive = (status || "").toUpperCase() === "ACTIVE";

  return (
    <span className={`badge ${isActive ? "badge--active" : "badge--inactive"}`}>
      {isActive ? "ACTIVE" : "INACTIVE"}
    </span>
  );
}
