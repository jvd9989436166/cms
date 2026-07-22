import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { agentService } from "../../api/services";
import Spinner from "../../components/common/Spinner";
import StatusBadge from "../../components/common/StatusBadge";
import PaginationBar from "../../components/common/PaginationBar";

const NEXT_STATUS = {
  APPROVED: null,
  PACKED: "OUT_FOR_DELIVERY",
  OUT_FOR_DELIVERY: "DELIVERED",
};

const STEPS = ["APPROVED", "PACKED", "OUT_FOR_DELIVERY", "DELIVERED"];

const ISSUE_TYPES = [
  { value: "WRONG_WEIGHT", label: "Wrong Weight" },
  { value: "INCORRECT_PACKAGE", label: "Incorrect Package" },
  { value: "DAMAGED_PACKAGE", label: "Damaged Package" },
  { value: "WRONG_ADDRESS", label: "Wrong Address" },
  { value: "OTHER", label: "Other" },
];

const AgentDashboard = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [notes, setNotes] = useState({});
  const [issueFormOpenId, setIssueFormOpenId] = useState(null);
  const [issueForm, setIssueForm] = useState({ issueType: "WRONG_WEIGHT", description: "" });
  const [submittingIssue, setSubmittingIssue] = useState(false);

  const load = (p) => {
    setLoading(true);
    agentService.getMyDeliveries({ page: p, size: 9 })
      .then(({ data }) => {
        setDeliveries(data.data.content);
        setTotalPages(data.data.totalPages);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(page); }, [page]);

  const stats = useMemo(() => {
    const active = deliveries.filter(d => !["DELIVERED", "FAILED", "CANCELLED"].includes(d.status)).length;
    const delivered = deliveries.filter(d => d.status === "DELIVERED").length;
    const failed = deliveries.filter(d => d.status === "FAILED").length;
    return { total: deliveries.length, active, delivered, failed };
  }, [deliveries]);

  const handleAccept = async (id) => {
    setBusyId(id);
    try {
      await agentService.acceptDelivery(id);
      toast.success("Delivery accepted - marked as Packed");
      load(page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to accept delivery");
    } finally {
      setBusyId(null);
    }
  };

  const handleAdvance = async (id, nextStatus) => {
    setBusyId(id);
    try {
      await agentService.updateStatus(id, { status: nextStatus, remarks: notes[id] || "" });
      toast.success(`Marked as ${nextStatus.replaceAll("_", " ")}`);
      load(page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update status");
    } finally {
      setBusyId(null);
    }
  };

  const handleFail = async (id) => {
    if (!window.confirm("Mark this delivery as Failed?")) return;
    setBusyId(id);
    try {
      await agentService.updateStatus(id, { status: "FAILED", remarks: notes[id] || "Delivery attempt failed" });
      toast.success("Marked as Failed");
      load(page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update status");
    } finally {
      setBusyId(null);
    }
  };

  const openIssueForm = (id) => {
    setIssueFormOpenId(issueFormOpenId === id ? null : id);
    setIssueForm({ issueType: "WRONG_WEIGHT", description: "" });
  };

  const handleReportIssue = async (courierId) => {
    if (!issueForm.description.trim()) {
      toast.error("Please describe the issue");
      return;
    }
    setSubmittingIssue(true);
    try {
      await agentService.reportIssue({
        courierId,
        issueType: issueForm.issueType,
        description: issueForm.description,
      });
      toast.success("Issue reported to admin successfully");
      setIssueFormOpenId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to report issue");
    } finally {
      setSubmittingIssue(false);
    }
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">My Assigned Deliveries</h2>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="card border-0 shadow-sm text-center p-3 h-100">
            <i className="bi bi-box-seam text-primary fs-3"></i>
            <h4 className="fw-bold mt-2 mb-0">{stats.total}</h4>
            <p className="text-muted small mb-0">Assigned (this page)</p>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card border-0 shadow-sm text-center p-3 h-100">
            <i className="bi bi-truck text-warning fs-3"></i>
            <h4 className="fw-bold mt-2 mb-0">{stats.active}</h4>
            <p className="text-muted small mb-0">Active</p>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card border-0 shadow-sm text-center p-3 h-100">
            <i className="bi bi-check-circle text-success fs-3"></i>
            <h4 className="fw-bold mt-2 mb-0">{stats.delivered}</h4>
            <p className="text-muted small mb-0">Delivered</p>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card border-0 shadow-sm text-center p-3 h-100">
            <i className="bi bi-x-circle text-danger fs-3"></i>
            <h4 className="fw-bold mt-2 mb-0">{stats.failed}</h4>
            <p className="text-muted small mb-0">Failed</p>
          </div>
        </div>
      </div>

      {loading ? <Spinner /> : (
        <div className="row g-4">
          {deliveries.length === 0 && (
            <div className="col-12 text-center text-muted py-5">
              <i className="bi bi-inbox fs-1 d-block mb-2"></i>
              No deliveries assigned to you yet.
            </div>
          )}
          {deliveries.map((d) => {
            const nextStatus = NEXT_STATUS[d.status];
            const isTerminal = ["DELIVERED", "FAILED", "CANCELLED", "AWAITING_ADMIN_CONFIRMATION"].includes(d.status);
            const stepIndex = STEPS.indexOf(d.status);

            return (
              <div className="col-12 col-lg-6 col-xl-4" key={d.id}>
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="fw-bold mb-0 text-truncate">{d.trackingNumber}</h6>
                      <StatusBadge status={d.status} />
                    </div>

                    {/* Mini progress stepper */}
                    {stepIndex >= 0 && (
                      <div className="d-flex align-items-center mb-3" aria-hidden="true">
                        {STEPS.map((s, idx) => (
                          <React.Fragment key={s}>
                            <span
                              className={`rounded-circle ${idx <= stepIndex ? "bg-primary" : "bg-secondary bg-opacity-25"}`}
                              style={{ width: 8, height: 8, flexShrink: 0 }}
                            />
                            {idx < STEPS.length - 1 && (
                              <span
                                className={`flex-grow-1 ${idx < stepIndex ? "bg-primary" : "bg-secondary bg-opacity-25"}`}
                                style={{ height: 2 }}
                              />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    )}

                    <div className="row g-2 mb-2">
                      <div className="col-6">
                        <p className="mb-1 small text-muted text-uppercase"><i className="bi bi-box-arrow-up me-1"></i>Sender</p>
                        <p className="mb-0 small fw-semibold">{d.senderName}</p>
                        <p className="mb-0 small">
                          <i className="bi bi-telephone me-1 text-primary"></i>
                          <a href={`tel:${d.senderPhone}`} className="text-decoration-none">{d.senderPhone}</a>
                        </p>
                        <p className="mb-0 small text-muted">
                          <i className="bi bi-geo-alt me-1"></i>{d.pickupAddress}, {d.pickupCity} - {d.pickupPincode}
                        </p>
                      </div>
                      <div className="col-6">
                        <p className="mb-1 small text-muted text-uppercase"><i className="bi bi-box-arrow-down me-1"></i>Receiver</p>
                        <p className="mb-0 small fw-semibold">{d.receiverName}</p>
                        <p className="mb-0 small">
                          <i className="bi bi-telephone me-1 text-primary"></i>
                          <a href={`tel:${d.receiverPhone}`} className="text-decoration-none">{d.receiverPhone}</a>
                        </p>
                        <p className="mb-0 small text-muted">
                          <i className="bi bi-geo-alt me-1"></i>{d.deliveryAddress}, {d.deliveryCity} - {d.deliveryPincode}
                        </p>
                      </div>
                    </div>

                    <div className="d-flex flex-wrap gap-3 small text-muted border-top pt-2 mb-2">
                      <span><i className="bi bi-box-seam me-1"></i>{d.weightKg} kg</span>
                      {d.productType && <span><i className="bi bi-tags me-1"></i>{d.productType.replaceAll("_", " ")}</span>}
                      {d.expectedDeliveryDate && (
                        <span><i className="bi bi-calendar-check me-1"></i>{new Date(d.expectedDeliveryDate).toLocaleDateString()}</span>
                      )}
                    </div>

                    <div className="mt-auto">
                      {!isTerminal && (
                        <>
                          <textarea
                            className="form-control form-control-sm mb-2" rows="2" placeholder="Add delivery note (optional)"
                            value={notes[d.id] || ""}
                            onChange={(e) => setNotes({ ...notes, [d.id]: e.target.value })}
                          />
                          <div className="d-flex flex-wrap gap-2 mb-2">
                            {d.status === "APPROVED" && (
                              <button className="btn btn-primary btn-sm" disabled={busyId === d.id} onClick={() => handleAccept(d.id)}>
                                Accept &amp; Pack
                              </button>
                            )}
                            {nextStatus && (
                              <button className="btn btn-success btn-sm" disabled={busyId === d.id} onClick={() => handleAdvance(d.id, nextStatus)}>
                                Mark as {nextStatus.replaceAll("_", " ")}
                              </button>
                            )}
                            {d.status !== "APPROVED" && (
                              <button className="btn btn-outline-danger btn-sm" disabled={busyId === d.id} onClick={() => handleFail(d.id)}>
                                Mark as Failed
                              </button>
                            )}
                          </div>
                        </>
                      )}

                      <button className="btn btn-outline-secondary btn-sm w-100" onClick={() => openIssueForm(d.id)}>
                        <i className="bi bi-flag me-1"></i>
                        {issueFormOpenId === d.id ? "Cancel Report" : "Report Issue"}
                      </button>

                      {issueFormOpenId === d.id && (
                        <div className="border rounded p-3 mt-3 bg-body-secondary">
                          <div className="mb-2">
                            <label className="form-label small mb-1">Tracking ID</label>
                            <input className="form-control form-control-sm" value={d.trackingNumber} disabled />
                          </div>
                          <div className="mb-2">
                            <label className="form-label small mb-1">Issue Type</label>
                            <select
                              className="form-select form-select-sm"
                              value={issueForm.issueType}
                              onChange={(e) => setIssueForm({ ...issueForm, issueType: e.target.value })}
                            >
                              {ISSUE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                          </div>
                          <div className="mb-2">
                            <label className="form-label small mb-1">Description</label>
                            <textarea
                              className="form-control form-control-sm" rows="2"
                              value={issueForm.description}
                              onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })}
                              placeholder="Describe the issue..."
                            />
                          </div>
                          <button
                            className="btn btn-primary btn-sm w-100" disabled={submittingIssue}
                            onClick={() => handleReportIssue(d.id)}
                          >
                            {submittingIssue ? "Submitting..." : "Submit Issue"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <PaginationBar page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};

export default AgentDashboard;
