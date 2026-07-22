import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { agentService } from "../../api/services";
import Spinner from "../../components/common/Spinner";

const availabilityColors = { AVAILABLE: "success", BUSY: "warning", OFFLINE: "secondary" };

const AgentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    agentService.getProfile()
      .then(({ data }) => setProfile(data.data))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await agentService.updateProfile(profile);
      setProfile(data.data);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner fullPage />;

  return (
    <div className="container py-4" style={{ maxWidth: "640px" }}>
      <h2 className="fw-bold mb-4">My Profile</h2>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Full Name</label>
                <input className="form-control" name="fullName" value={profile.fullName || ""} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Phone</label>
                <input className="form-control" name="phone" value={profile.phone || ""} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Email</label>
                <input className="form-control" value={profile.email || ""} disabled />
              </div>
              <div className="col-md-6">
                <label className="form-label">Username</label>
                <input className="form-control" value={profile.username || ""} disabled />
              </div>
              <div className="col-md-6">
                <label className="form-label">Vehicle Number</label>
                <input className="form-control" name="vehicleNumber" value={profile.vehicleNumber || ""} onChange={handleChange} placeholder="e.g. KA-01-AB-1234" />
              </div>
              <div className="col-md-6">
                <label className="form-label">Service Area</label>
                <input className="form-control" name="serviceArea" value={profile.serviceArea || ""} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label d-block">Availability</label>
                <span className={`badge bg-${availabilityColors[profile.availability] || "secondary"} fs-6`}>
                  {profile.availability}
                </span>
              </div>
              <div className="col-md-6">
                <label className="form-label d-block">Assigned Couriers</label>
                <span className="badge bg-primary-subtle text-primary border fs-6">{profile.assignedCourierCount ?? 0}</span>
              </div>
              {profile.registrationMessage && (
                <div className="col-12">
                  <label className="form-label">Registration Message</label>
                  <textarea className="form-control" value={profile.registrationMessage} disabled rows="2" />
                </div>
              )}
            </div>
            <button type="submit" className="btn btn-primary mt-4" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AgentProfile;
