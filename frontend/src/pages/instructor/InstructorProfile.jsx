
import { useState } from "react";
import { User, Mail, Shield, GraduationCap } from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";

const InstructorProfile = () => {
  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  });

  return (
    <div className="instructor-dashboard">
      <Sidebar role="instructor" />

      <main className="instructor-main">
        <Navbar />

        <div className="instructor-content">
          <div className="instructor-header">
            <div>
              <span className="dashboard-label">
                INSTRUCTOR PANEL
              </span>

              <h1>My Profile</h1>

              <p>View your instructor account information.</p>
            </div>
          </div>

          <section className="instructor-profile-card">
            <div className="instructor-profile-cover">
              <div className="instructor-profile-avatar">
                <User size={48} />
              </div>
            </div>

            <div className="instructor-profile-details">
              <h2>{user.name || "Instructor"}</h2>
              <p className="instructor-profile-role">
                <GraduationCap size={17} />
                Instructor
              </p>

              <div className="instructor-profile-info">
                <div className="instructor-profile-info-item">
                  <Mail size={20} />
                  <div>
                    <span>Email Address</span>
                    <strong>
                      {user.email || "Email not available"}
                    </strong>
                  </div>
                </div>

                <div className="instructor-profile-info-item">
                  <Shield size={20} />
                  <div>
                    <span>Account Role</span>
                    <strong>{user.role || "Instructor"}</strong>
                  </div>
                </div>

                <div className="instructor-profile-info-item">
                  <User size={20} />
                  <div>
                    <span>Account ID</span>
                    <strong>
                      {user._id || user.id || "Not available"}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default InstructorProfile;
