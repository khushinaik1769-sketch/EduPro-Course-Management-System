
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  UserCheck,
  BookOpen,
  GraduationCap,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  UserCog,
  ClipboardList,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const AdminDashboard = () => {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);

  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalInstructors: 0,
    totalAdmins: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Admin Dashboard Data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        statsResponse,
        usersResponse,
        coursesResponse,
      ] = await Promise.all([
        api.get("/admin/dashboard-stats"),
        api.get("/admin/users"),
        api.get("/courses"),
      ]);

      // Dashboard Statistics
      if (statsResponse.data.success) {
        setDashboardStats(statsResponse.data.stats);
      }

      // Users Data
      const usersData =
        usersResponse.data.users ||
        usersResponse.data;

      setUsers(
        Array.isArray(usersData) ? usersData : []
      );

      // Courses Data
      const coursesData =
        coursesResponse.data.courses ||
        coursesResponse.data;

      setCourses(
        Array.isArray(coursesData) ? coursesData : []
      );

    } catch (err) {
      console.error("Admin Dashboard Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Dashboard Statistics Cards
  const stats = [
    {
      title: "Total Users",
      value: dashboardStats.totalUsers,
      icon: Users,
      color: "blue",
    },
    {
      title: "Active Users",
      value: dashboardStats.activeUsers,
      icon: UserCheck,
      color: "green",
    },
    {
      title: "Total Courses",
      value: dashboardStats.totalCourses,
      icon: BookOpen,
      color: "purple",
    },
    {
      title: "Students",
      value: dashboardStats.totalStudents,
      icon: GraduationCap,
      color: "cyan",
    },
  ];

  return (
    <div className="admin-layout">
      <Sidebar role="admin" />

      <div className="admin-main">
        <Navbar />

        <main className="admin-content">

          {/* Welcome Section */}
          <div className="admin-welcome">
            <div>
              <span className="admin-label">
                <ShieldCheck size={15} />
                ADMIN CONTROL PANEL
              </span>

              <h1>
                Welcome back, {user?.name || "Admin"}!
              </h1>

              <p>
                Manage users, monitor courses and control
                your EduPro learning platform.
              </p>
            </div>

            <button
              className="admin-refresh-btn"
              onClick={fetchDashboardData}
              disabled={loading}
            >
              <RefreshCw
                size={17}
                className={loading ? "admin-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="admin-error">
              {error}

              <button onClick={fetchDashboardData}>
                Try Again
              </button>
            </div>
          )}

          {/* Statistics Cards */}
          <section className="admin-stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  className="admin-stat-card"
                  key={stat.title}
                >
                  <div
                    className={`admin-stat-icon ${stat.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  <div>
                    <p>{stat.title}</p>

                    <h2>
                      {loading ? "..." : stat.value}
                    </h2>
                  </div>
                </div>
              );
            })}
          </section>

          {/* User Overview and Quick Actions */}
          <section className="admin-overview-grid">

            {/* User Overview */}
            <div className="admin-panel">

              <div className="admin-panel-header">
                <div>
                  <h2>User Overview</h2>
                  <p>Platform user distribution</p>
                </div>

                <Link to="/admin/users">
                  Manage Users
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="admin-role-list">

                <div className="admin-role-item">
                  <div className="admin-role-info">
                    <span className="role-dot student-dot"></span>
                    <span>Students</span>
                  </div>

                  <strong>
                    {loading ? "..." : dashboardStats.totalStudents}
                  </strong>
                </div>

                <div className="admin-role-item">
                  <div className="admin-role-info">
                    <span className="role-dot instructor-dot"></span>
                    <span>Instructors</span>
                  </div>

                  <strong>
                    {loading ? "..." : dashboardStats.totalInstructors}
                  </strong>
                </div>

                <div className="admin-role-item">
                  <div className="admin-role-info">
                    <span className="role-dot admin-dot"></span>
                    <span>Admins</span>
                  </div>

                  <strong>
                    {loading ? "..." : dashboardStats.totalAdmins}
                  </strong>
                </div>

                <div className="admin-role-item">
                  <div className="admin-role-info">
                    <span className="role-dot student-dot"></span>
                    <span>Inactive Users</span>
                  </div>

                  <strong>
                    {loading ? "..." : dashboardStats.inactiveUsers}
                  </strong>
                </div>

              </div>
            </div>

            {/* Quick Actions */}
            <div className="admin-panel admin-quick-panel">
              <h2>Quick Actions</h2>
              <p>Manage your platform easily</p>

              <Link
                to="/admin/users"
                className="admin-action-link"
              >
                <Users size={19} />
                <span>Manage Users</span>
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/admin/courses"
                className="admin-action-link"
              >
                <BookOpen size={19} />
                <span>View All Courses</span>
                <ArrowRight size={17} />
              </Link>

            </div>
          </section>

          {/* Additional Statistics */}
          <section className="admin-stats-grid">

            <div className="admin-stat-card">
              <div className="admin-stat-icon green">
                <UserCog size={23} />
              </div>

              <div>
                <p>Total Instructors</p>
                <h2>
                  {loading ? "..." : dashboardStats.totalInstructors}
                </h2>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon purple">
                <ClipboardList size={23} />
              </div>

              <div>
                <p>Total Enrollments</p>
                <h2>
                  {loading ? "..." : dashboardStats.totalEnrollments}
                </h2>
              </div>
            </div>

          </section>

          {/* Recent Courses */}
          <section className="admin-panel admin-courses-panel">

            <div className="admin-panel-header">
              <div>
                <h2>Recent Courses</h2>
                <p>Latest courses available on EduPro</p>
              </div>

              <Link to="/admin/courses">
                View All
                <ArrowRight size={15} />
              </Link>
            </div>

            {loading ? (
              <div className="admin-empty">
                Loading courses...
              </div>
            ) : courses.length === 0 ? (
              <div className="admin-empty">
                No courses available yet.
              </div>
            ) : (
              <div className="admin-course-list">

                {courses.slice(0, 5).map((course) => (
                  <div
                    className="admin-course-item"
                    key={course._id || course.id}
                  >

                    <div className="admin-course-image">
                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                        />
                      ) : (
                        <BookOpen size={23} />
                      )}
                    </div>

                    <div className="admin-course-details">
                      <h3>{course.title}</h3>

                      <p>
                        {course.instructor?.name ||
                          course.instructor ||
                          "Instructor"}
                      </p>
                    </div>

                    <span className="admin-course-category">
                      {course.category || "General"}
                    </span>

                  </div>
                ))}

              </div>
            )}

          </section>

        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
