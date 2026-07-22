import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authService } from "../api/services";

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1 = enter email, 2 = set new password
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCheckEmail = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authService.checkEmail({ email });
      if (data.success) {
        toast.success("Email verified. Please set a new password.");
        setStep(2);
      } else {
        toast.error(data.message || "No account found with that email address");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "No account found with that email address");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword({ email, newPassword });
      toast.success("Password reset successfully! Please log in.");
      navigate("/login");
    } catch (err) {
      const responseData = err.response?.data;
      if (responseData?.data && typeof responseData.data === "object") {
        Object.values(responseData.data).forEach((msg) => toast.error(msg));
      } else {
        toast.error(responseData?.message || "Unable to reset password");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: "460px" }}>
      <div className="card shadow-sm border-0">
        <div className="card-body p-4">
          <h3 className="text-center fw-bold mb-4">Forgot Password</h3>

          {step === 1 && (
            <form onSubmit={handleCheckEmail} noValidate>
              <p className="text-muted small mb-3">Enter your registered email address to reset your password.</p>
              <div className="mb-3">
                <label className="form-label">Registered Email</label>
                <input
                  type="email" className="form-control" value={email}
                  onChange={(e) => setEmail(e.target.value)} required
                />
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? "Checking..." : "Continue"}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleResetPassword} noValidate>
              <p className="text-muted small mb-3">Set a new password for <strong>{email}</strong>.</p>
              <div className="mb-3">
                <label className="form-label">New Password</label>
                <input
                  type="password" className="form-control" value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)} minLength={6} required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password" className="form-control" value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)} minLength={6} required
                />
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          )}

          <p className="text-center mt-3 mb-0">
            Remembered your password? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
