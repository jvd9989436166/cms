import React, { useState } from "react";
import { toast } from "react-toastify";
import { trackingService } from "../api/services";
import Spinner from "../components/common/Spinner";
import StatusBadge from "../components/common/StatusBadge";

const TrackCourier = () => {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackingNumber.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const { data } = await trackingService.track(trackingNumber.trim());
      setResult(data.data);
    } catch (err) {
      setResult(null);
      toast.error(err.response?.data?.message || "Tracking number not found");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <h2 className="fw-bold text-center mb-4">Track Your Courier</h2>

      <form onSubmit={handleTrack} className="row justify-content-center g-2 mb-5">
        <div className="col-md-6">
          <input
            type="text" className="form-control form-control-lg"
            placeholder="Enter tracking number e.g. CMS2026000001"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
          />
        </div>
        <div className="col-md-2 d-grid">
          <button className="btn btn-primary btn-lg" type="submit">Track</button>
        </div>
      </form>

      {loading && <Spinner />}

      {!loading && searched && !result && (
        <div className="alert alert-warning text-center">No shipment found for this tracking number.</div>
      )}

      {!loading && result && (
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <h5 className="mb-0">Tracking No: {result.courier.trackingNumber}</h5>
                  <StatusBadge status={result.courier.status} />
                </div>
                <hr />
                <div className="row">
                  <div className="col-md-6">
                    <p className="mb-1 text-muted small">FROM</p>
                    <p className="fw-semibold mb-0">{result.courier.senderName}</p>
                    <p className="mb-0">{result.courier.pickupAddress}, {result.courier.pickupCity} - {result.courier.pickupPincode}</p>
                  </div>
                  <div className="col-md-6">
                    <p className="mb-1 text-muted small">TO</p>
                    <p className="fw-semibold mb-0">{result.courier.receiverName}</p>
                    <p className="mb-0">{result.courier.deliveryAddress}, {result.courier.deliveryCity} - {result.courier.deliveryPincode}</p>
                  </div>
                </div>
                <hr />
                <div className="row text-center">
                  <div className="col-3">
                    <p className="text-muted small mb-0">Weight</p>
                    <p className="fw-semibold">{result.courier.weightKg} kg</p>
                  </div>
                  <div className="col-3">
                    <p className="text-muted small mb-0">Product Type</p>
                    <p className="fw-semibold">{result.courier.productType ? result.courier.productType.replaceAll("_", " ") : "-"}</p>
                  </div>
                  <div className="col-3">
                    <p className="text-muted small mb-0">Shipping Cost</p>
                    <p className="fw-semibold">₹{result.courier.shippingCost}</p>
                  </div>
                  <div className="col-3">
                    <p className="text-muted small mb-0">Expected Delivery</p>
                    <p className="fw-semibold">
                      {result.courier.expectedDeliveryDate ? new Date(result.courier.expectedDeliveryDate).toLocaleDateString() : "-"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h5 className="mb-4">Tracking Timeline</h5>
                <ul className="list-unstyled ms-2">
                  {result.history.map((h, idx) => (
                    <li key={idx} className="d-flex mb-4">
                      <div className="me-3 text-center">
                        <div
                          className={`rounded-circle d-flex align-items-center justify-content-center bg-primary text-white`}
                          style={{ width: 36, height: 36 }}
                        >
                          <i className="bi bi-check-lg"></i>
                        </div>
                        {idx !== result.history.length - 1 && (
                          <div className="mx-auto bg-primary" style={{ width: 2, height: 40 }}></div>
                        )}
                      </div>
                      <div>
                        <p className="fw-semibold mb-0">{h.status.replaceAll("_", " ")}</p>
                        {h.location && <p className="mb-0 text-muted small">{h.location}</p>}
                        {h.remarks && <p className="mb-0 text-muted small">{h.remarks}</p>}
                        <p className="mb-0 text-muted small">{new Date(h.createdAt).toLocaleString()}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackCourier;
