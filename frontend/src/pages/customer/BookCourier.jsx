import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { customerService, shippingService } from "../../api/services";

const today = new Date().toISOString().split("T")[0];

const initialForm = {
  senderName: "", senderPhone: "", pickupAddress: "", pickupCity: "", pickupPincode: "",
  receiverName: "", receiverPhone: "", deliveryAddress: "", deliveryCity: "", deliveryPincode: "",
  parcelDescription: "", parcelImage: "", weightKg: "",
  productType: "DOCUMENTS", deliveryType: "STANDARD", expectedDeliveryDate: "",
};

const PRODUCT_TYPES = [
  { value: "DOCUMENTS", label: "Documents" },
  { value: "CLOTHING", label: "Clothing" },
  { value: "ELECTRONICS", label: "Electronics" },
  { value: "FOOD", label: "Food" },
  { value: "FRAGILE_GLASSWARE", label: "Fragile / Glassware" },
  { value: "OTHER", label: "Other" },
];

const DELIVERY_TYPES = [
  { value: "STANDARD", label: "Standard Delivery (+₹0)" },
  { value: "EXPRESS", label: "Express Delivery (+₹20)" },
  { value: "SAME_DAY", label: "Same Day Delivery (+₹40)" },
];

const weightTierLabel = (weightKg) => {
  if (!weightKg || weightKg <= 0) return "-";
  if (weightKg <= 0.5) return "₹4 (up to 500g)";
  if (weightKg <= 1) return "₹8 (500g - 1kg)";
  if (weightKg <= 3) return "₹15 (1 - 3kg)";
  if (weightKg <= 5) return "₹25 (3 - 5kg)";
  return "₹40 (above 5kg)";
};

const BookCourier = () => {
  const [form, setForm] = useState(initialForm);
  const [cost, setCost] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image is too large. Please choose a photo under 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, parcelImage: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const weight = parseFloat(form.weightKg);
    const ready = weight > 0 && form.pickupCity.trim() && form.pickupPincode.trim()
      && form.deliveryCity.trim() && form.deliveryPincode.trim();
    if (!ready) {
      setCost(null);
      return;
    }
    const timer = setTimeout(() => {
      shippingService.calculateCost({
        weightKg: weight,
        pickupCity: form.pickupCity, pickupPincode: form.pickupPincode,
        deliveryCity: form.deliveryCity, deliveryPincode: form.deliveryPincode,
        deliveryType: form.deliveryType,
      })
        .then(({ data }) => setCost(data.data))
        .catch(() => setCost(null));
    }, 300);
    return () => clearTimeout(timer);
  }, [form.weightKg, form.pickupCity, form.pickupPincode, form.deliveryCity, form.deliveryPincode, form.deliveryType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const weight = parseFloat(form.weightKg);
    if (!weight || weight <= 0) {
      toast.error("Please enter a valid parcel weight greater than 0");
      return;
    }
    if (!form.expectedDeliveryDate) {
      toast.error("Please select an expected delivery date");
      return;
    }
    if (!form.parcelImage) {
      toast.error("Please upload a photo of the package before booking");
      return;
    }
    setLoading(true);
    try {
      const payload = { ...form, weightKg: weight };
      const { data } = await customerService.bookCourier(payload);
      toast.success(`Courier booked! Tracking No: ${data.data.trackingNumber}`);
      navigate(`/customer/couriers/${data.data.id}`);
    } catch (err) {
      const responseData = err.response?.data;
      if (responseData?.data && typeof responseData.data === "object") {
        // Field-level validation errors, e.g. { weightKg: "Weight is required" }
        Object.values(responseData.data).forEach((msg) => toast.error(msg));
      } else {
        toast.error(responseData?.message || "Booking failed. Please check the form.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Book a Courier</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h5 className="mb-3"><i className="bi bi-box-arrow-up me-2 text-primary"></i>Sender / Pickup Details</h5>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Sender Name</label>
                    <input className="form-control" name="senderName" value={form.senderName} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Sender Phone</label>
                    <input className="form-control" name="senderPhone" value={form.senderPhone} onChange={handleChange} required />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Pickup Address</label>
                    <input className="form-control" name="pickupAddress" value={form.pickupAddress} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">City</label>
                    <input className="form-control" name="pickupCity" value={form.pickupCity} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Pincode</label>
                    <input className="form-control" name="pickupPincode" value={form.pickupPincode} onChange={handleChange} required />
                  </div>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h5 className="mb-3"><i className="bi bi-box-arrow-down me-2 text-primary"></i>Receiver / Delivery Details</h5>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Receiver Name</label>
                    <input className="form-control" name="receiverName" value={form.receiverName} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Receiver Phone</label>
                    <input className="form-control" name="receiverPhone" value={form.receiverPhone} onChange={handleChange} required />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Delivery Address</label>
                    <input className="form-control" name="deliveryAddress" value={form.deliveryAddress} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">City</label>
                    <input className="form-control" name="deliveryCity" value={form.deliveryCity} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Pincode</label>
                    <input className="form-control" name="deliveryPincode" value={form.deliveryPincode} onChange={handleChange} required />
                  </div>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h5 className="mb-3"><i className="bi bi-box me-2 text-primary"></i>Parcel Details</h5>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label">Description</label>
                    <input className="form-control" name="parcelDescription" value={form.parcelDescription} onChange={handleChange} placeholder="e.g. Books, electronics, documents..." />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Parcel Photo <span className="text-danger">*</span> (required)</label>
                    <input
                      type="file" accept="image/*" className="form-control"
                      onChange={handleImageChange} required
                    />
                    <small className="text-muted">A photo of the package must be uploaded before booking.</small>
                    {form.parcelImage && (
                      <div className="mt-2">
                        <img
                          src={form.parcelImage} alt="Parcel preview"
                          className="rounded border"
                          style={{ width: 100, height: 100, objectFit: "cover" }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Weight (kg)</label>
                    <input type="number" step="0.1" min="0.1" className="form-control" name="weightKg" value={form.weightKg} onChange={handleChange} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Product Type</label>
                    <select className="form-select" name="productType" value={form.productType} onChange={handleChange}>
                      {PRODUCT_TYPES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Expected Delivery Date</label>
                    <input
                      type="date" className="form-control" name="expectedDeliveryDate"
                      value={form.expectedDeliveryDate} onChange={handleChange} min={today} required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Delivery Type</label>
                    <select className="form-select" name="deliveryType" value={form.deliveryType} onChange={handleChange}>
                      {DELIVERY_TYPES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Payment Method</label>
                    <div className="form-check">
                      <input className="form-check-input" type="radio" checked readOnly id="codOption" />
                      <label className="form-check-label" htmlFor="codOption">
                        Cash on Delivery (COD)
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card border-0 shadow-sm sticky-top" style={{ top: "90px" }}>
              <div className="card-body">
                <h5 className="mb-3">Shipping Cost Estimate</h5>
                <ul className="list-unstyled small text-muted">
                  <li className="d-flex justify-content-between">
                    <span>Weight Charge</span>
                    <span>{form.weightKg ? weightTierLabel(parseFloat(form.weightKg)) : "-"}</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span>Location Charge</span>
                    <span>{form.pickupCity && form.deliveryCity ? "Based on pickup/delivery location" : "-"}</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span>Delivery Type</span>
                    <span>{DELIVERY_TYPES.find((d) => d.value === form.deliveryType)?.label}</span>
                  </li>
                </ul>
                <hr />
                <div className="d-flex justify-content-between fw-bold fs-5">
                  <span>Total</span>
                  <span className="text-primary">{cost !== null ? `₹${cost}` : "--"}</span>
                </div>

                <hr />
                <ul className="list-unstyled small text-muted mb-0">
                  <li className="d-flex justify-content-between">
                    <span>Expected Delivery</span>
                    <span className="fw-semibold text-dark">{form.expectedDeliveryDate || "-"}</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span>Payment</span>
                    <span className="fw-semibold text-dark">Cash on Delivery</span>
                  </li>
                </ul>

                <button type="submit" className="btn btn-primary w-100 mt-4" disabled={loading}>
                  {loading ? "Booking..." : "Confirm Booking"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default BookCourier;
