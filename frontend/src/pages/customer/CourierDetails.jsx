import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { customerService } from "../../api/services";
import Spinner from "../../components/common/Spinner";
import StatusBadge from "../../components/common/StatusBadge";

const CourierDetails = () => {
  const { id } = useParams();
  const [courier, setCourier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    customerService.getCourierById(id)
      .then(({ data }) => setCourier(data.data))
      .catch(() => toast.error("Unable to load courier details"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleCancel = async () => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    setCancelling(true);
    try {
      await customerService.cancelBooking(id);
      toast.success("Booking cancelled successfully");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to cancel booking");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Spinner fullPage />;
  if (!courier) return <div className="container py-5 text-center">Courier not found.</div>;

  const canCancel = courier.status === "BOOKED";

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <h2 className="fw-bold mb-0">Courier Details</h2>
        <div className="d-flex gap-2">
          <Link to={`/customer/couriers/${id}/invoice`} className="btn btn-outline-primary">
            <i className="bi bi-receipt me-1"></i>View Invoice
          </Link>
          {canCancel && (
            <button className="btn btn-outline-danger" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? "Cancelling..." : "Cancel Booking"}
            </button>
          )}
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <h5 className="mb-0">{courier.trackingNumber}</h5>
            <StatusBadge status={courier.status} />
          </div>
          {courier.parcelImage && (
            <div className="mb-3">
              <img
                src={courier.parcelImage} alt="Parcel"
                className="rounded border"
                style={{ maxWidth: 220, maxHeight: 220, objectFit: "cover" }}
              />
            </div>
          )}
          <hr />
          <div className="row">
            <div className="col-md-6">
              <p className="text-muted small mb-1">SENDER</p>
              <p className="mb-0 fw-semibold">{courier.senderName}</p>
              <p className="mb-0">{courier.senderPhone}</p>
              <p className="mb-0">{courier.pickupAddress}, {courier.pickupCity} - {courier.pickupPincode}</p>
            </div>
            <div className="col-md-6">
              <p className="text-muted small mb-1">RECEIVER</p>
              <p className="mb-0 fw-semibold">{courier.receiverName}</p>
              <p className="mb-0">{courier.receiverPhone}</p>
              <p className="mb-0">{courier.deliveryAddress}, {courier.deliveryCity} - {courier.deliveryPincode}</p>
            </div>
          </div>
          <hr />
          <div className="row g-3">
            <div className="col-6 col-md-3">
              <p className="text-muted small mb-0">Parcel</p>
              <p className="fw-semibold">{courier.parcelDescription || "-"}</p>
            </div>
            <div className="col-6 col-md-3">
              <p className="text-muted small mb-0">Weight</p>
              <p className="fw-semibold">{courier.weightKg} kg</p>
            </div>
            <div className="col-6 col-md-3">
              <p className="text-muted small mb-0">Product Type</p>
              <p className="fw-semibold">{courier.productType ? courier.productType.replaceAll("_", " ") : "-"}</p>
            </div>
            <div className="col-6 col-md-3">
              <p className="text-muted small mb-0">Shipping Cost</p>
              <p className="fw-semibold">₹{courier.shippingCost}</p>
            </div>
          </div>
          <hr />
          <div className="row g-3">
            <div className="col-6 col-md-4">
              <p className="text-muted small mb-0">Expected Delivery Date</p>
              <p className="fw-semibold">
                {courier.expectedDeliveryDate ? new Date(courier.expectedDeliveryDate).toLocaleDateString() : "-"}
              </p>
            </div>
            <div className="col-6 col-md-4">
              <p className="text-muted small mb-0">Payment Method</p>
              <p className="fw-semibold">Cash on Delivery</p>
            </div>
          </div>
          {courier.agentName && (
            <>
              <hr />
              <p className="mb-0"><strong>Delivery Agent:</strong> {courier.agentName}</p>
            </>
          )}
          {courier.deliveryNotes && (
            <>
              <hr />
              <p className="mb-0"><strong>Delivery Notes:</strong> {courier.deliveryNotes}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourierDetails;
