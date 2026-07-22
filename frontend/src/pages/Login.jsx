import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const roleHome = { ADMIN: "/admin/dashboard", CUSTOMER: "/customer/dashboard", AGENT: "/agent/dashboard" };

const Login = () => {
  const [form, setForm] = useState({ username: "", password: "", role: "CUSTOMER" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = await login(form.username, form.password, form.role);
      toast.success(`Welcome back, ${payload.fullName}!`);
      navigate(roleHome[payload.role] || "/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: "460px" }}>
      <div className="card shadow-sm border-0">
        <div className="card-body p-4">
          <h3 className="text-center fw-bold mb-4">Login to CMS</h3>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label">Login As</label>
              <select className="form-select" name="role" value={form.role} onChange={handleChange} required>
                <option value="CUSTOMER">Customer</option>
                <option value="ADMIN">Admin</option>
                <option value="AGENT">Delivery Person</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label">Username or Email</label>
              <input
                type="text" name="username" className="form-control"
                value={form.username} onChange={handleChange} required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password" name="password" className="form-control"
                value={form.password} onChange={handleChange} required
              />
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="text-center mt-3 mb-0">
            <Link to="/forgot-password">Forgot Password?</Link>
          </p>

          <p className="text-center mt-2 mb-0">
            Don't have an account? <Link to="/register">Register here</Link>
          </p>

          <hr />
          <p className="small text-muted mb-1">Demo credentials:</p>
          <ul className="small text-muted mb-0">
            <li>Admin: <code>admin / Admin@123</code></li>
            <li>Customer: <code>customer1 / Customer@123</code></li>
            <li>Delivery Person: <code>agent1 / Agent@123</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;
