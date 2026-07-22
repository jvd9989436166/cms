import React, { useEffect, useState } from "react";
import { customerService } from "../../api/services";
import Spinner from "../../components/common/Spinner";

const typeIcon = {
  WARNING: "bi-exclamation-triangle-fill text-danger",
  STATUS_UPDATE: "bi-truck text-primary",
  REGISTRATION: "bi-person-check text-success",
};

const CustomerNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerService.getNotifications()
      .then(({ data }) => {
        // Capture unread state as it was on load, then mark everything read in the background
        setNotifications(data.data);
        const hasUnread = data.data.some((n) => !n.read);
        if (hasUnread) {
          customerService.markAllNotificationsRead().catch(() => {});
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullPage />;

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4"><i className="bi bi-bell me-2"></i>Notifications</h2>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {notifications.length === 0 ? (
            <p className="text-muted text-center py-3 mb-0">No notifications yet.</p>
          ) : (
            <ul className="list-group list-group-flush">
              {notifications.map((n) => (
                <li key={n.id} className={`list-group-item d-flex justify-content-between align-items-start ${!n.read ? "bg-light" : ""}`}>
                  <div className="d-flex align-items-start gap-2">
                    <i className={`bi ${typeIcon[n.type] || "bi-info-circle text-secondary"} mt-1`}></i>
                    <div>
                      <p className="mb-1">{n.message}</p>
                      <span className="text-muted small">{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                  {!n.read && <span className="badge bg-primary ms-2">New</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerNotifications;
