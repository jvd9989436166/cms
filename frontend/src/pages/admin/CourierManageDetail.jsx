import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { adminService } from "../../api/services";
import Spinner from "../../components/common/Spinner";
import StatusBadge from "../../components/common/StatusBadge";

const STATUS_OPTIONS = ["BOOKED", "APPROVED", "PACKED", "OUT_FOR_DELIVERY", "ON_HOLD", "AWAITING_ADMIN_CONFIRMATION", "DELIVERED", "FAILED", "CANCELLED"];

const CourierManageDetail = () => {
  const { id } = useParams();
  const [courier, setCourier] = useState(null);
  const [agents, setAgents] = useState([]);

  const [assignMode, setAssignMode] = useState("SINGLE"); // SINGLE | TWO
  const [selectedAgent, setSelectedAgent] = useState("");
  const [selectedPickupAgent, setSelectedPickupAgent] = useState("");

  const [newStatus, setNewStatus] = useState("");
  const [remarks, setRemarks] = useState("");
  const [location, setLocation] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editCost, setEditCost] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([adminService.getCourierById(id), adminService.getAgents({ page: 0, size: 100 })])
      .then(([courierRes, agentsRes]) => {
        const c = courierRes.data.data;
        setCourier(c);
        setNewStatus(c.status);
        setEditDate(c.expectedDeliveryDate ? c.expectedDeliveryDate.split("T")[0] : "");
        setEditCost(c.shippingCost ?? "");
        setAgents(agentsRes.data.data.content);

        // Reflect the courier's current assignment as the starting point
        setAssignMode(c.pickupAgentId ? "TWO" : "SINGLE");
        setSelectedAgent(c.agentId ? String(c.agentId) : "");
        setSelectedPickupAgent(c.pickupAgentId ? String(c.pickupAgentId) : "");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleAssign = async () => {
    if (!selectedAgent) {
      return toast.warn(assignMode === "TWO" ? "Please select a final delivery person" : "Please select a delivery person");
    }
    if (assignMode === "TWO" && !selectedPickupAgent) {
      return toast.warn("Please select a pickup delivery person");
    }
    setSaving(true);
    try {
      const payload = assignMode === "TWO"
        ? { agentId: selectedAgent, pickupAgentId: selectedPickupAgent }
        : { agentId: selectedAgent };
      await adminService.assignAgent(id, payload);
      toast.success(assignMode === "TWO" ? "Pickup and final delivery persons assigned successfully" : "Delivery person assigned successfully");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to assign delivery person(s)");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async () => {
    setSaving(true);
    try {
      await adminService.updateStatus(id, { status: newStatus, location, remarks });
      toast.success("Status updated successfully");
      setRemarks(""); setLocation("");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update status");
    } finally {
      setSaving(false);
    }
  };

  const handleEditSave = async () => {
    setSaving(true);
    try {
      const payload = {};
      if (editDate) payload.expectedDeliveryDate = editDate;
      if (editCost !== "") payload.shippingCost = parseFloat(editCost);
      await adminService.editCourier(id, payload);
      toast.success("Booking details updated successfully");
      load();
    } catch (err) {
      const responseData = err.response?.data;
      if (responseData?.data && typeof responseData.data === "object") {
        Object.values(responseData.data).forEach((msg) => toast.error(msg));
      } else {
        toast.error(responseData?.message || "Unable to update booking details");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm("Cancel this booking? This should only be used for invalid bookings.")) return;
    setSaving(true);
    try {
      await adminService.updateStatus(id, { status: "CANCELLED", remarks: "Cancelled by admin" });
      toast.success("Booking cancelled");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to cancel booking");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this booking permanently? This is meant for invalid or duplicate bookings and cannot be undone.")) return;
    setSaving(true);
    try {
      await adminService.deleteCourier(id);
      toast.success("Booking deleted successfully");
      window.history.back();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to delete booking");
      setSaving(false);
    }
  };

  const handleConfirmDelivery = async () => {
    if (!window.confirm("Confirm this delivery? The customer will be notified that their courier has been delivered.")) return;
    setSaving(true);
    try {
      await adminService.confirmDelivery(id);
      toast.success("Delivery confirmed. Customer has been notified.");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to confirm delivery");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner fullPage />;
  if (!courier) return <div className="container py-5 text-center">Courier not found.</div>;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <h2 className="fw-bold mb-0">Courier #{courier.trackingNumber}</h2>
        <div className="d-flex align-items-center gap-2">
          <StatusBadge status={courier.status} />
          {courier.status === "AWAITING_ADMIN_CONFIRMATION" && (
            <button className="btn btn-sm btn-success" onClick={handleConfirmDelivery} disabled={saving}>
              <i className="bi bi-check2-circle me-1"></i>Confirm Delivery
            </button>
          )}
          <button className="btn btn-sm btn-outline-danger" onClick={handleCancel} disabled={saving}>Cancel Booking</button>
          <button className="btn btn-sm btn-outline-danger" onClick={handleDelete} disabled={saving}>
            <i className="bi bi-trash me-1"></i>Delete
          </button>
        </div>
      </div>

      {courier.status === "AWAITING_ADMIN_CONFIRMATION" && (
        <div className="alert alert-info d-flex align-items-center gap-2">
          <i className="bi bi-info-circle fs-5"></i>
          <span>
            The final delivery person has marked this courier as delivered. The customer will only be notified
            once you confirm the delivery below.
          </span>
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="mb-3">Shipment Info</h5>
              <p className="small text-muted mb-3">Tracking ID, customer account, and sender/receiver details cannot be edited by an admin.</p>
              <div className="row">
                <div className="col-md-6">
                  <p className="text-muted small mb-1">SENDER</p>
                  <p className="mb-0 fw-semibold">{courier.senderName}</p>
                  <p className="mb-0">{courier.pickupAddress}, {courier.pickupCity}</p>
                </div>
                <div className="col-md-6">
                  <p className="text-muted small mb-1">RECEIVER</p>
                  <p className="mb-0 fw-semibold">{courier.receiverName}</p>
                  <p className="mb-0">{courier.deliveryAddress}, {courier.deliveryCity}</p>
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-6 col-md-3"><p className="text-muted small mb-0">Weight</p><p className="fw-semibold">{courier.weightKg} kg</p></div>
                <div className="col-6 col-md-3"><p className="text-muted small mb-0">Product Type</p><p className="fw-semibold">{courier.productType ? courier.productType.replaceAll("_", " ") : "-"}</p></div>
                <div className="col-6 col-md-3"><p className="text-muted small mb-0">Cost</p><p className="fw-semibold">₹{courier.shippingCost}</p></div>
                <div className="col-6 col-md-3"><p className="text-muted small mb-0">Expected Delivery</p><p className="fw-semibold">{courier.expectedDeliveryDate ? new Date(courier.expectedDeliveryDate).toLocaleDateString() : "-"}</p></div>
                {courier.pickupAgentName ? (
                  <>
                    <div className="col-6 col-md-3"><p className="text-muted small mb-0">Pickup Person</p><p className="fw-semibold">{courier.pickupAgentName}</p></div>
                    <div className="col-6 col-md-3"><p className="text-muted small mb-0">Final Delivery Person</p><p className="fw-semibold">{courier.agentName || "Unassigned"}</p></div>
                  </>
                ) : (
                  <div className="col-6 col-md-3"><p className="text-muted small mb-0">Delivery Person</p><p className="fw-semibold">{courier.agentName || "Unassigned"}</p></div>
                )}
                <div className="col-6 col-md-3"><p className="text-muted small mb-0">Payment</p><p className="fw-semibold">Cash on Delivery</p></div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="mb-3">Edit Booking Details</h5>
              <p className="small text-muted mb-3">Admins may only edit the expected delivery date and shipping price.</p>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small">Expected Delivery Date</label>
                  <input type="date" className="form-control" value={editDate} onChange={(e) => setEditDate(e.target.value)} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small">Shipping Price (₹)</label>
                  <input type="number" step="0.01" min="0" className="form-control" value={editCost} onChange={(e) => setEditCost(e.target.value)} />
                </div>
              </div>
              <button className="btn btn-primary mt-3" onClick={handleEditSave} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="mb-3">Assign Delivery Person(s)</h5>

              <div className="btn-group w-100 mb-3" role="group">
                <input
                  type="radio" className="btn-check" id="modeSingle" checked={assignMode === "SINGLE"}
                  onChange={() => setAssignMode("SINGLE")}
                />
                <label className={`btn btn-sm ${assignMode === "SINGLE" ? "btn-primary" : "btn-outline-primary"}`} htmlFor="modeSingle">
                  Single Delivery Person
                </label>

                <input
                  type="radio" className="btn-check" id="modeTwo" checked={assignMode === "TWO"}
                  onChange={() => setAssignMode("TWO")}
                />
                <label className={`btn btn-sm ${assignMode === "TWO" ? "btn-primary" : "btn-outline-primary"}`} htmlFor="modeTwo">
                  Two Delivery Persons
                </label>
              </div>

              {assignMode === "SINGLE" ? (
                <>
                  <p className="small text-muted mb-2">One delivery person handles both pickup and final delivery — suitable when pickup and delivery locations are nearby.</p>
                  <select className="form-select mb-2" value={selectedAgent} onChange={(e) => setSelectedAgent(e.target.value)}>
                    <option value="">Select delivery person...</option>
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>{a.fullName} ({a.serviceArea || "N/A"}) — {a.availability}</option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <p className="small text-muted mb-2">
                    The pickup person collects the parcel from the sender for internal transit; the final delivery person delivers it to the receiver afterwards.
                  </p>
                  <label className="form-label small mb-1">Pickup Delivery Person</label>
                  <select className="form-select mb-2" value={selectedPickupAgent} onChange={(e) => setSelectedPickupAgent(e.target.value)}>
                    <option value="">Select pickup delivery person...</option>
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>{a.fullName} ({a.serviceArea || "N/A"}) — {a.availability}</option>
                    ))}
                  </select>
                  <label className="form-label small mb-1">Final Delivery Person</label>
                  <select className="form-select mb-2" value={selectedAgent} onChange={(e) => setSelectedAgent(e.target.value)}>
                    <option value="">Select final delivery person...</option>
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>{a.fullName} ({a.serviceArea || "N/A"}) — {a.availability}</option>
                    ))}
                  </select>
                </>
              )}

              <button className="btn btn-primary w-100" onClick={handleAssign} disabled={saving}>
                {saving ? "Assigning..." : "Assign"}
              </button>
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="mb-3">Update Courier Status</h5>
              <div className="mb-3">
                <label className="form-label small">Status</label>
                <select className="form-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label small">Location</label>
                <input className="form-control" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Chennai Hub" />
              </div>
              <div className="mb-3">
                <label className="form-label small">Remarks</label>
                <textarea className="form-control" rows="2" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
              </div>
              <button className="btn btn-primary w-100" onClick={handleStatusUpdate} disabled={saving}>
                {saving ? "Updating..." : "Update Status"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourierManageDetail;
