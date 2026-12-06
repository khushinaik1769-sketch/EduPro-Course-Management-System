
import { useEffect, useState } from "react";
import {
  User,
  Mail,
  ShieldCheck,
  Save,
  Loader2,
  RefreshCw,
  CheckCircle,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";


const AdminProfile = () => {
  const { user, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!formData.name.trim() || !formData.email.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      await updateProfile({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
      });

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to update profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });

    setMessage("");
    setError("");
  };

  if (!user) {
    return (
      <div className="admin-profile-loading">
        Please login to view your profile.
      </div>
    );
  }

  return (
    <main className="admin-profile-page">
      <div className="admin-profile-container">

        {/* Page Heading */}
        <div className="admin-profile-heading">
          <h1>My Profile</h1>
          <p>
            Manage your personal information and account details.
          </p>
        </div>

        {/* Main Profile Card */}
        <section className="admin-profile-card">

          {/* Profile Header */}
          <div className="admin-profile-header">

            <div className="admin-profile-avatar">
              {user.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="admin-profile-header-info">
              <h2>{user.name}</h2>
              <p>{user.email}</p>

              <span className="admin-role-badge">
                <ShieldCheck size={17} />
                Administrator
              </span>
            </div>

          </div>

          {/* Profile Form */}
          <div className="admin-profile-body">

            <div className="admin-profile-section-title">
              <h3>Personal Information</h3>
              <p>Update your name and email address.</p>
            </div>

            {message && (
              <div className="admin-profile-alert success">
                <CheckCircle size={18} />
                {message}
              </div>
            )}

            {error && (
              <div className="admin-profile-alert error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              {/* Full Name */}
              <div className="admin-profile-form-group">
                <label htmlFor="admin-name">Full Name</label>

                <div className="admin-profile-input-wrapper">
                  <User size={20} />

                  <input
                    id="admin-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="admin-profile-form-group">
                <label htmlFor="admin-email">Email Address</label>

                <div className="admin-profile-input-wrapper">
                  <Mail size={20} />

                  <input
                    id="admin-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              {/* Account Role */}
              <div className="admin-profile-form-group">
                <label htmlFor="admin-role">Account Role</label>

                <div className="admin-profile-input-wrapper">
                  <ShieldCheck size={20} />

                  <input
                    id="admin-role"
                    type="text"
                    value="Administrator"
                    readOnly
                  />
                </div>
              </div>

              {/* Account Status */}
              <div className="admin-profile-form-group">
                <label>Account Status</label>

                <span
                  className={`admin-profile-status ${
                    user.isActive === false ? "inactive" : "active"
                  }`}
                >
                  <span className="admin-status-dot"></span>
                  {user.isActive === false ? "Inactive" : "Active"}
                </span>
              </div>

              {/* Buttons */}
              <div className="admin-profile-actions">

                <button
                  type="submit"
                  className="admin-profile-btn save"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="admin-spin" size={18} />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      Save Changes
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="admin-profile-btn reset"
                  onClick={handleReset}
                  disabled={loading}
                >
                  <RefreshCw size={18} />
                  Reset
                </button>

              </div>

            </form>
          </div>
        </section>
      </div>
    </main>
  );
};

export default AdminProfile;
