import React from "react";

const statusColors = {
  BOOKED: "info",
  APPROVED: "primary",
  PACKED: "primary",
  OUT_FOR_DELIVERY: "warning",
  AWAITING_ADMIN_CONFIRMATION: "info",
  DELIVERED: "success",
  FAILED: "danger",
  CANCELLED: "dark",
  ON_HOLD: "warning",
};

const StatusBadge = ({ status }) => {
  const color = statusColors[status] || "secondary";
  return <span className={`badge bg-${color}`}>{status?.replaceAll("_", " ")}</span>;
};

export default StatusBadge;
