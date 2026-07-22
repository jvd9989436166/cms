import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { adminService } from "../../api/services";
import Spinner from "../../components/common/Spinner";
import StatusBadge from "../../components/common/StatusBadge";
import PaginationBar from "../../components/common/PaginationBar";

const STATUS_OPTIONS = ["BOOKED", "APPROVED", "PACKED", "OUT_FOR_DELIVERY", "ON_HOLD", "AWAITING_ADMIN_CONFIRMATION", "DELIVERED", "FAILED", "CANCELLED"];

const ManageCouriers = () => {
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [trackingNumber, setTrackingNumber] = useState("");
  const [status, setStatus] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [searching, setSearching] = useState(false);

  const loadAll = (p) => {
    setLoading(true);
    setSearching(false);
    adminService.getAllCouriers({ page: p, size: 8, sortBy: "createdAt", direction: "desc" })
      .then(({ data }) => {
        setCouriers(data.data.content);
        setTotalPages(data.data.totalPages);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadAll(page); }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setLoading(true);
    setSearching(true);
    adminService.searchCouriers({ trackingNumber, status: status || undefined, receiverName, page: 0, size: 8 })
      .then(({ data }) => {
        setCouriers(data.data.content);
        setTotalPages(data.data.totalPages);
        setPage(0);
      })
      .catch(() => toast.error("Search failed"))
      .finally(() => setLoading(false));
  };

  const handleReset = () => {
    setTrackingNumber(""); setStatus(""); setReceiverName("");
    setPage(0);
    loadAll(0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this booking? This is meant for invalid or duplicate bookings and cannot be undone.")) return;
    try {
      await adminService.deleteCourier(id);
      toast.success("Booking deleted successfully");
      searching ? handleSearch({ preventDefault: () => {} }) : loadAll(page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to delete booking");
    }
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Manage Couriers</h2>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={handleSearch} className="row g-2 align-items-end">
            <div className="col-md-4">
              <label className="form-label small">Tracking Number</label>
              <input className="form-control" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="CMS2026000001" />
            </div>
            <div className="col-md-3">
              <label className="form-label small">Receiver Name</label>
              <input className="form-control" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} />
            </div>
            <div className="col-md-3">
              <label className="form-label small">Status</label>
              <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">All</option>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
              </select>
            </div>
            <div className="col-md-2 d-flex gap-2">
              <button className="btn btn-primary flex-fill" type="submit"><i className="bi bi-search"></i></button>
              <button className="btn btn-outline-secondary" type="button" onClick={handleReset}>Reset</button>
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {loading ? <Spinner /> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr><th>Tracking No.</th><th>Customer</th><th>Receiver</th><th>Agent</th><th>Status</th><th>Cost</th><th></th></tr>
                </thead>
                <tbody>
                  {couriers.length === 0 && <tr><td colSpan="7" className="text-center text-muted py-3">No couriers found.</td></tr>}
                  {couriers.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-semibold">{c.trackingNumber}</td>
                      <td>{c.customerName}</td>
                      <td>{c.receiverName}</td>
                      <td>{c.agentName || <span className="text-muted">Unassigned</span>}</td>
                      <td><StatusBadge status={c.status} /></td>
                      <td>₹{c.shippingCost}</td>
                      <td className="d-flex gap-2">
                        <Link to={`/admin/couriers/${c.id}`} className="btn btn-sm btn-outline-primary">Manage</Link>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c.id)} title="Delete invalid/duplicate booking">
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!searching && <PaginationBar page={page} totalPages={totalPages} onPageChange={setPage} />}
        </div>
      </div>
    </div>
  );
};

export default ManageCouriers;
