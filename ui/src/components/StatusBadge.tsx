interface StatusBadgeProps {
  status: string;
}

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  LISTING_STATUS_ACTIVE: { bg: "#dcfce7", text: "#166534", label: "Active" },
  LISTING_STATUS_INACTIVE: { bg: "#fef9c3", text: "#854d0e", label: "Inactive" },
  LISTING_STATUS_SOLD: { bg: "#dbeafe", text: "#1e40af", label: "Sold" },
  LISTING_STATUS_DELETED: { bg: "#fee2e2", text: "#991b1b", label: "Deleted" },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? { bg: "#f3f4f6", text: "#374151", label: status };

  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 10px",
        borderRadius: "9999px",
        fontSize: "12px",
        fontWeight: 600,
        backgroundColor: style.bg,
        color: style.text,
      }}
    >
      {style.label}
    </span>
  );
}
