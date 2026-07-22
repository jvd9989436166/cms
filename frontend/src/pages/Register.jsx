import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const roleHome = { CUSTOMER: "/customer/dashboard", AGENT: "/agent/dashboard" };

const initialForm = {
  role: "CUSTOMER",
  username: "", email: "", password: "", fullName: "", phone: "",
  address: "", city: "", state: "", pincode: "",
  vehicleNumber: "", registrationMessage: "",
};

const Register = () => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = await register(form);
      toast.success("Registration successful! Welcome " + payload.fullName);
      navigate(roleHome[payload.role] || "/");
    } catch (err) {
      const responseData = err.response?.data;
      if (responseData?.data && typeof responseData.data === "object") {
        // Field-level validation errors, e.g. { phone: "Phone number is required" }
        Object.values(responseData.data).forEach((msg) => toast.error(msg));
      } else {
        toast.error(responseData?.message || "Registration failed. Please check your details.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: "640px" }}>
      <div className="card shadow-sm border-0">
        <div className="card-body p-4">
          <h3 className="text-center fw-bold mb-4">Create Your Account</h3>

          <form onSubmit={handleSubmit} noValidate>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label">Register As</label>
                <select className="form-select" name="role" value={form.role} onChange={handleChange} required>
                  <option value="CUSTOMER">Customer</option>
                  <option value="AGENT">Delivery Person</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Full Name</label>
                <input type="text" name="fullName" className="form-control" value={form.fullName} onChange={handleChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Username</label>
                <input type="text" name="username" className="form-control" value={form.username} onChange={handleChange} minLength={4} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Email</label>
                <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Phone</label>
                <input type="tel" name="phone" className="form-control" value={form.phone} onChange={handleChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Password</label>
                <input type="password" name="password" className="form-control" value={form.password} onChange={handleChange} minLength={6} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Pincode</label>
                <input type="text" name="pincode" className="form-control" value={form.pincode} onChange={handleChange} />
              </div>
              <div className="col-12">
                <label className="form-label">Address</label>
                <input type="text" name="address" className="form-control" value={form.address} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label">City{form.role === "AGENT" ? " / Service Area" : ""}</label>
                <input type="text" name="city" className="form-control" value={form.city} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label">State</label>
                <input type="text" name="state" className="form-control" value={form.state} onChange={handleChange} />
              </div>

              {form.role === "AGENT" && (
                <div className="col-12">
                  <label className="form-label">Vehicle Number (optional)</label>
                  <input type="text" name="vehicleNumber" className="form-control" value={form.vehicleNumber} onChange={handleChange} placeholder="e.g. KA-01-AB-1234" />
                </div>
              )}

              <div className="col-12">
                <label className="form-label">Registration Message (optional)</label>
                <textarea
                  name="registrationMessage" className="form-control" rows="2"
                  value={form.registrationMessage} onChange={handleChange}
                  placeholder="Anything you'd like us to know?"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-100 mt-4" disabled={loading}>
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>

          <p className="text-center mt-3 mb-0">
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
