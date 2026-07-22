import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { customerService } from "../../api/services";
import Spinner from "../../components/common/Spinner";
import StatusBadge from "../../components/common/StatusBadge";

const CustomerDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerService.getMyBookings({ page: 0, size: 5, sortBy: "createdAt", direction: "desc" })
      .then(({ data }) => setBookings(data.data.content))
      .finally(() => setLoading(false));
  }, []);

  const activeCount = bookings.filter(b => !["DELIVERED", "CANCELLED", "FAILED"].includes(b.status)).length;
  const deliveredCount = bookings.filter(b => b.status === "DELIVERED").length;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <h2 className="fw-bold mb-0">My Dashboard</h2>
        <Link to="/customer/book" className="btn btn-primary"><i className="bi bi-plus-circle me-1"></i>Book a Courier</Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm text-center p-3">
            <i className="bi bi-box-seam text-primary fs-2"></i>
            <h4 className="fw-bold mt-2">{bookings.length}</h4>
            <p className="text-muted mb-0">Recent Bookings</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm text-center p-3">
            <i className="bi bi-truck text-warning fs-2"></i>
            <h4 className="fw-bold mt-2">{activeCount}</h4>
            <p className="text-muted mb-0">Active Shipments</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm text-center p-3">
            <i className="bi bi-check-circle text-success fs-2"></i>
            <h4 className="fw-bold mt-2">{deliveredCount}</h4>
            <p className="text-muted mb-0">Delivered</p>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Recent Bookings</h5>
            <Link to="/customer/bookings" className="small">View all</Link>
          </div>
          {loading ? <Spinner /> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th></th>
                    <th>Tracking No.</th>
                    <th>Receiver</th>
                    <th>Status</th>
                    <th>Cost</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.length === 0 && (
                    <tr><td colSpan="6" className="text-center text-muted py-3">No bookings yet.</td></tr>
                  )}
                  {bookings.map((b) => (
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
                      <td>{b.trackingNumber}</td>
                      <td>{b.receiverName}</td>
                      <td><StatusBadge status={b.status} /></td>
                      <td>₹{b.shippingCost}</td>
                      <td><Link to={`/customer/couriers/${b.id}`} className="btn btn-sm btn-outline-primary">View</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
