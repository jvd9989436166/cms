import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { customerService } from "../../api/services";
import Spinner from "../../components/common/Spinner";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    customerService.getProfile()
      .then(({ data }) => setProfile(data.data))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await customerService.updateProfile(profile);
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
              <div className="col-12">
                <label className="form-label">Address</label>
                <input className="form-control" name="address" value={profile.address || ""} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label">City</label>
                <input className="form-control" name="city" value={profile.city || ""} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label">State</label>
                <input className="form-control" name="state" value={profile.state || ""} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Pincode</label>
                <input className="form-control" name="pincode" value={profile.pincode || ""} onChange={handleChange} />
              </div>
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

export default Profile;
