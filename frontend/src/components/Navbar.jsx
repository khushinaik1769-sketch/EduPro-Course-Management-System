
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  GraduationCap,
  Search,
  Bell,
  User,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Settings,
  BookOpen,
  CalendarCheck,
  Users,
} from "lucide-react";

import api from "../services/api";

function Navbar() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestNotification, setLatestNotification] = useState(null);

  const navigate = useNavigate();

  const knownNotificationIds = useRef(new Set());
  const firstFetch = useRef(true);
  const toastTimer = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = user.role || "student";

  // Role-based routes
  const notificationPath =
    role === "instructor"
      ? "/instructor/notifications"
      : role === "admin"
      ? "/admin/notifications"
      : "/student/notifications";

  const dashboardPath =
    role === "instructor"
      ? "/instructor/dashboard"
      : role === "admin"
      ? "/admin/dashboard"
      : "/student/dashboard";

  const profilePath =
    role === "instructor"
      ? "/instructor/profile"
      : role === "admin"
      ? "/admin/profile"
      : "/student/profile";

  // Fetch notifications
  const fetchUnreadNotifications = async () => {
    if (!localStorage.getItem("token")) return;

    try {
      const response = await api.get("/notifications");
      const items = response.data.notifications || [];

      setUnreadCount(
        response.data.unreadCount ??
          items.filter((item) => !item.isRead).length
      );

      if (firstFetch.current) {
        items.forEach((item) =>
          knownNotificationIds.current.add(item._id)
        );

        firstFetch.current = false;
        return;
      }

      const newNotification = items.find(
        (item) =>
          !item.isRead &&
          !knownNotificationIds.current.has(item._id)
      );

      items.forEach((item) =>
        knownNotificationIds.current.add(item._id)
      );

      if (newNotification) {
        setLatestNotification(newNotification);

        if (toastTimer.current) {
          window.clearTimeout(toastTimer.current);
        }

        toastTimer.current = window.setTimeout(() => {
          setLatestNotification(null);
        }, 6000);
      }
    } catch (error) {
      console.error("Navbar Notification Error:", error);
    }
  };

  useEffect(() => {
    fetchUnreadNotifications();

    const interval = window.setInterval(
      fetchUnreadNotifications,
      10000
    );

    return () => {
      window.clearInterval(interval);

      if (toastTimer.current) {
        window.clearTimeout(toastTimer.current);
      }
    };
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Course search
  const handleSearch = (e) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(
        `/student/courses?search=${encodeURIComponent(search)}`
      );

      setMobileMenu(false);
    }
  };

  // Notification click
  const handleNotificationClick = () => {
    navigate(notificationPath);
    setMobileMenu(false);
    setProfileMenu(false);
    setLatestNotification(null);
  };

  // Profile click
  const handleProfileClick = () => {
    navigate(profilePath);
    setProfileMenu(false);
    setMobileMenu(false);
  };

  return (
    <>
      <header className="edu-navbar">

        {/* LOGO */}
        <Link to={dashboardPath} className="edu-logo">
          <div className="edu-logo-icon">
            <GraduationCap size={42} />
          </div>

          <div className="edu-logo-text">
            <h2>
              Edu<span>Pro</span>
            </h2>

            <p>Course Management System</p>
          </div>
        </Link>

        {/* NAVIGATION LINKS */}
        <nav className={`edu-nav-links ${mobileMenu ? "show" : ""}`}>

          {role === "student" && (
            <>
              <Link
                to="/student/dashboard"
                onClick={() => setMobileMenu(false)}
              >
                Learn
              </Link>

              <Link
                to="/student/courses"
                onClick={() => setMobileMenu(false)}
              >
                Enroll
              </Link>

              <Link
                to="/student/my-learning"
                onClick={() => setMobileMenu(false)}
              >
                Grow
              </Link>

              <Link
                to="/student/attendance"
                onClick={() => setMobileMenu(false)}
              >
                Attendance
              </Link>
            </>
          )}

          {role === "instructor" && (
            <>
              <Link
                to="/instructor/dashboard"
                onClick={() => setMobileMenu(false)}
              >
                Dashboard
              </Link>

              <Link
                to="/instructor/my-courses"
                onClick={() => setMobileMenu(false)}
              >
                My Courses
              </Link>

              <Link
                to="/instructor/attendance"
                onClick={() => setMobileMenu(false)}
              >
                Attendance
              </Link>

              <Link
                to="/instructor/students"
                onClick={() => setMobileMenu(false)}
              >
                My Students
              </Link>
            </>
          )}

          {role === "admin" && (
            <>
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenu(false)}
              >
                Dashboard
              </Link>

              <Link
                to="/admin/users"
                onClick={() => setMobileMenu(false)}
              >
                Manage Users
              </Link>

              <Link
                to="/admin/courses"
                onClick={() => setMobileMenu(false)}
              >
                Manage Courses
              </Link>
            </>
          )}
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="edu-nav-actions">

          {/* SEARCH */}
          {role === "student" && (
            <form className="edu-search" onSubmit={handleSearch}>
              <Search size={17} />

              <input
                type="text"
                placeholder="Search courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </form>
          )}

          {/* NOTIFICATION BELL */}
          <button
            type="button"
            className="edu-icon-btn notification-bell-button"
            title="Notifications"
            aria-label={`Notifications, ${unreadCount} unread`}
            onClick={handleNotificationClick}
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="notification-count-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* PROFILE DROPDOWN */}
          <div className="edu-profile-wrapper">

            <button
              type="button"
              className="edu-profile"
              onClick={() => setProfileMenu(!profileMenu)}
            >
              <div className="profile-avatar">
                <User size={19} />
              </div>

              <span>My Profile</span>

              <ChevronDown size={15} />
            </button>

            {profileMenu && (
              <div className="edu-profile-dropdown">

                <div className="dropdown-user">
                  <div className="profile-avatar">
                    <User size={20} />
                  </div>

                  <div>
                    <h4>{user.name || "Welcome Back!"}</h4>
                    <p>{role}</p>
                  </div>
                </div>

                <div className="dropdown-divider"></div>

                {/* PROFILE */}
                <button
                  type="button"
                  onClick={handleProfileClick}
                >
                  <User size={16} />
                  My Profile
                </button>

                {/* STUDENT LEARNING */}
                {role === "student" && (
                  <Link
                    to="/student/my-learning"
                    onClick={() => setProfileMenu(false)}
                  >
                    <BookOpen size={16} />
                    My Learning
                  </Link>
                )}

                {/* INSTRUCTOR COURSES */}
                {role === "instructor" && (
                  <Link
                    to="/instructor/my-courses"
                    onClick={() => setProfileMenu(false)}
                  >
                    <BookOpen size={16} />
                    My Courses
                  </Link>
                )}

                {/* INSTRUCTOR ATTENDANCE */}
                {role === "instructor" && (
                  <Link
                    to="/instructor/attendance"
                    onClick={() => setProfileMenu(false)}
                  >
                    <CalendarCheck size={16} />
                    Mark Attendance
                  </Link>
                )}

                {/* DASHBOARD */}
                <Link
                  to={dashboardPath}
                  onClick={() => setProfileMenu(false)}
                >
                  <Settings size={16} />
                  Dashboard
                </Link>

                {/* LOGOUT */}
                <button
                  type="button"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  Logout
                </button>

              </div>
            )}
          </div>

          {/* MOBILE MENU */}
          <button
            type="button"
            className="edu-mobile-toggle"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? (
              <X size={24} />
            ) : (
              <Menu size={24} />
            )}
          </button>

        </div>
      </header>

      {/* LIVE NOTIFICATION POPUP */}
      {latestNotification && (
        <button
          type="button"
          className="notification-toast"
          onClick={handleNotificationClick}
        >
          <Bell size={20} />

          <span>
            <strong>{latestNotification.title}</strong>

            <small>{latestNotification.message}</small>
          </span>

          <X size={17} />
        </button>
      )}
    </>
  );
}

export default Navbar;
