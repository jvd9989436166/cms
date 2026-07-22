import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { customerService } from "../../api/services";
import Spinner from "../../components/common/Spinner";
import StatusBadge from "../../components/common/StatusBadge";
import PaginationBar from "../../components/common/PaginationBar";

const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");

  const load = (p) => {
    setLoading(true);
    customerService.getMyBookings({ page: p, size: 8, sortBy: "createdAt", direction: "desc" })
      .then(({ data }) => {
        setBookings(data.data.content);
        setTotalPages(data.data.totalPages);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(page); }, [page]);

  const filtered = statusFilter ? bookings.filter(b => b.status === statusFilter) : bookings;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <h2 className="fw-bold mb-0">Booking History</h2>
        <select className="form-select w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="BOOKED">Booked</option>
          <option value="APPROVED">Approved</option>
          <option value="PACKED">Packed</option>
          <option value="OUT_FOR_DELIVERY">Out For Delivery</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="AWAITING_ADMIN_CONFIRMATION">Awaiting Confirmation</option>
          <option value="DELIVERED">Delivered</option>
          <option value="FAILED">Failed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {loading ? <Spinner /> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th></th>
                    <th>Tracking No.</th>
                    <th>Receiver</th>
                    <th>Weight</th>
                    <th>Cost</th>
                    <th>Status</th>
                    <th>Booked On</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr><td colSpan="8" className="text-center text-muted py-3">No bookings found.</td></tr>
                  )}
                  {filtered.map((b) => (
                    <tr key={b.id}>
                      <td>
                        {b.parcelImage ? (
                          <img src={b.parcelImage} alt="Parcel" className="rounded" style={{ width: 40, height: 40, objectFit: "cover" }} />
                        ) : (
                          <div className="rounded bg-light d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                            <i className="bi bi-box-seam text-muted"></i>
                          </div>
                        )}
                      </td>
                      <td className="fw-semibold">{b.trackingNumber}</td>
                      <td>{b.receiverName}</td>
                      <td>{b.weightKg} kg</td>
                      <td>₹{b.shippingCost}</td>
                      <td><StatusBadge status={b.status} /></td>
                      <td>{new Date(b.createdAt).toLocaleDateString()}</td>
                      <td><Link to={`/customer/couriers/${b.id}`} className="btn btn-sm btn-outline-primary">View</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <PaginationBar page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
};

export default BookingHistory;
