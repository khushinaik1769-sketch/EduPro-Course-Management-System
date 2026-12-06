
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const StudentProfile = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch logged-in student profile
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/auth/me");
      const userData = response.data.user;

      setUser(userData);

      setFormData({
        name: userData.name || "",
        email: userData.email || "",
      });
    } catch (err) {
      console.error("Profile Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Update profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await api.put("/auth/me", {
        name: formData.name,
        email: formData.email,
      });

      setUser(response.data.user);

      setFormData({
        name: response.data.user.name,
        email: response.data.user.email,
      });

      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      console.error("Profile Update Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      name: user.name || "",
      email: user.email || "",
    });

    setEditing(false);
    setError("");
    setMessage("");
  };

  // Loading
  if (loading) {
    return (
      <div className="student-profile-page profile-center">
        <div className="profile-loader"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  // Error
  if (!user) {
    return (
      <div className="student-profile-page profile-center">
        <h2>Unable to Load Profile</h2>
        <p>{error}</p>
        <button onClick={fetchProfile}>Try Again</button>
      </div>
    );
  }

  const initials = (user.name || "Student")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <div className="student-profile-page">
      <div className="student-profile-container">

        {/* Back Navigation */}
        <Link
          to="/student/dashboard"
          className="profile-back-link"
        >
          ← Back to Dashboard
        </Link>

        {/* Page Heading */}
        <div className="profile-page-heading">
          <div>
            <span className="profile-eyebrow">
              STUDENT ACCOUNT
            </span>

            <h1>My Profile</h1>

            <p>
              Manage your personal information and account details.
            </p>
          </div>
        </div>

        {/* Success Message */}
        {message && (
          <div className="profile-success-message">
            ✓ {message}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="profile-error-message">
            {error}
          </div>
        )}

        {/* Profile Header Card */}
        <div className="profile-header-card">
          <div className="profile-avatar">
            {initials}
          </div>

          <div className="profile-header-info">
            <h2>{user.name}</h2>
            <p>{user.email}</p>

            <span className="profile-role-badge">
              {user.role}
            </span>
          </div>

          {!editing && (
            <button
              className="profile-edit-button"
              onClick={() => {
                setEditing(true);
                setMessage("");
                setError("");
              }}
            >
              ✎ Edit Profile
            </button>
          )}
        </div>

        {/* Profile Information */}
        <div className="profile-details-card">
          <div className="profile-section-heading">
            <div>
              <h2>Personal Information</h2>
              <p>
                Your registered account information
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="profile-form-grid">

              {/* Full Name */}
              <div className="profile-field">
                <label htmlFor="name">Full Name</label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter your full name"
                  required
                  minLength={2}
                />
              </div>

              {/* Email */}
              <div className="profile-field">
                <label htmlFor="email">Email Address</label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter your email"
                  required
                />
              </div>

              {/* Role */}
              <div className="profile-field">
                <label>Account Role</label>

                <input
                  type="text"
                  value={user.role || "student"}
                  disabled
                />
              </div>

              {/* Account Status */}
              <div className="profile-field">
                <label>Account Status</label>

                <input
                  type="text"
                  value={
                    user.isActive ? "Active" : "Inactive"
                  }
                  disabled
                />
              </div>

              {/* Joined Date */}
              <div className="profile-field">
                <label>Member Since</label>

                <input
                  type="text"
                  value={joinedDate}
                  disabled
                />
              </div>

              {/* User ID */}
              <div className="profile-field">
                <label>Student Account ID</label>

                <input
                  type="text"
                  value={user._id || ""}
                  disabled
                />
              </div>
            </div>

            {/* Edit Actions */}
            {editing && (
              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-save-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Account Information */}
        <div className="profile-account-card">
          <div className="profile-account-icon">✓</div>

          <div>
            <h3>Your Account is Protected</h3>
            <p>
              Your profile information is linked to your EduPro
              account. Only your personal details can be edited here.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default StudentProfile;
