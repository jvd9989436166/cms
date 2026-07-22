import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { adminService } from "../../api/services";
import Spinner from "../../components/common/Spinner";

const STATUS_COLORS = {
  REPORTED: "warning",
  CUSTOMER_NOTIFIED: "info",
  RESOLVED: "success",
  REJECTED: "secondary",
};

const IssueReports = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [detailsIssue, setDetailsIssue] = useState(null);
  const [notifyIssue, setNotifyIssue] = useState(null);

  const load = () => {
    setLoading(true);
    adminService.getIssues()
      .then(({ data }) => setIssues(data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleResolve = async (id) => {
    setBusyId(id);
    try {
      await adminService.resolveIssue(id);
      toast.success("Issue marked as resolved");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update issue");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm("Reject this issue report? It will be marked as rejected.")) return;
    setBusyId(id);
    try {
      await adminService.rejectIssue(id);
      toast.success("Issue report rejected");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to reject issue");
    } finally {
      setBusyId(null);
    }
  };

  const confirmNotifyCustomer = async () => {
    if (!notifyIssue) return;
    setBusyId(notifyIssue.id);
    try {
      await adminService.notifyCustomer(notifyIssue.id);
      toast.success("Customer notified. Courier placed on hold.");
      setNotifyIssue(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to notify customer");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Issue Reports</h2>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {loading ? <Spinner /> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Tracking ID</th><th>Delivery Person</th><th>Issue Type</th>
                    <th>Description</th><th>Date</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.length === 0 && (
                    <tr><td colSpan="7" className="text-center text-muted py-3">No issues reported yet.</td></tr>
                  )}
                  {issues.map((i) => {
                    const isFinal = ["RESOLVED", "REJECTED"].includes(i.status);
                    return (
                      <tr key={i.id}>
                        <td className="fw-semibold">{i.trackingNumber}</td>
                        <td>{i.deliveryPersonName}</td>
                        <td>{i.issueType.replaceAll("_", " ")}</td>
                        <td className="small" style={{ maxWidth: 220 }}>{i.description}</td>
                        <td>{new Date(i.createdAt).toLocaleString()}</td>
                        <td>
                          <span className={`badge bg-${STATUS_COLORS[i.status] || "secondary"}`}>{i.status.replaceAll("_", " ")}</span>
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setDetailsIssue(i)}>
                              View
                            </button>
                            {!isFinal && (
                              <>
                                <button
                                  className="btn btn-sm btn-outline-warning" disabled={busyId === i.id}
                                  onClick={() => setNotifyIssue(i)}
                                >
                                  Notify Customer
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-success" disabled={busyId === i.id}
                                  onClick={() => handleResolve(i.id)}
                                >
                                  Resolve
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger" disabled={busyId === i.id}
                                  onClick={() => handleReject(i.id)}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* View Details modal */}
      {detailsIssue && (
        <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Issue Details</h5>
                <button type="button" className="btn-close" onClick={() => setDetailsIssue(null)}></button>
              </div>
              <div className="modal-body">
                <p><strong>Tracking ID:</strong> {detailsIssue.trackingNumber}</p>
                <p><strong>Delivery Person:</strong> {detailsIssue.deliveryPersonName}</p>
                <p><strong>Issue Type:</strong> {detailsIssue.issueType.replaceAll("_", " ")}</p>
                <p><strong>Description:</strong> {detailsIssue.description}</p>
                <p><strong>Reported On:</strong> {new Date(detailsIssue.createdAt).toLocaleString()}</p>
                <p className="mb-0"><strong>Status:</strong> {detailsIssue.status.replaceAll("_", " ")}</p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setDetailsIssue(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notify Customer confirmation modal */}
      {notifyIssue && (
        <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirm: Notify Customer</h5>
                <button type="button" className="btn-close" onClick={() => setNotifyIssue(null)}></button>
              </div>
              <div className="modal-body">
                <p>You are about to send a warning notification to the customer for the following issue:</p>
                <p><strong>Tracking ID:</strong> {notifyIssue.trackingNumber}</p>
                <p><strong>Issue Type:</strong> {notifyIssue.issueType.replaceAll("_", " ")}</p>
                <p><strong>Description:</strong> {notifyIssue.description}</p>
                <p className="text-warning mb-0">
                  <i className="bi bi-exclamation-triangle me-1"></i>
                  This will place the courier on hold and immediately notify the customer.
                </p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setNotifyIssue(null)}>Cancel</button>
                <button className="btn btn-warning" disabled={busyId === notifyIssue.id} onClick={confirmNotifyCustomer}>
                  {busyId === notifyIssue.id ? "Sending..." : "Confirm & Notify"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssueReports;
