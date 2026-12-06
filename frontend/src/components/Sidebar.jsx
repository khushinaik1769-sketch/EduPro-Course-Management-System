
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  TrendingUp,
  Bell,
  Users,
  Settings,
  User,
  LogOut,
  X,
  Menu,
  ChevronRight,
  CalendarCheck,
  ClipboardList,
  Award,
} from "lucide-react";

function Sidebar({ role: roleProp }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);

  const storedUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const role = roleProp || storedUser.role || "student";

  // STUDENT MENU
  const studentMenu = [
    { title: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
    { title: "All Courses", path: "/student/courses", icon: BookOpen },
    { title: "My Learning", path: "/student/my-learning", icon: GraduationCap },
    { title: "My Progress", path: "/student/progress", icon: TrendingUp },
    { title: "Quizzes", path: "/student/quizzes", icon: ClipboardList },
    { title: "My Certificates", path: "/student/certificates", icon: Award },
    { title: "Attendance", path: "/student/attendance", icon: CalendarCheck },
    { title: "Notifications", path: "/student/notifications", icon: Bell },
    { title: "Profile", path: "/student/profile", icon: User },
  ];

  // INSTRUCTOR MENU
  const instructorMenu = [
    { title: "Dashboard", path: "/instructor/dashboard", icon: LayoutDashboard },
    { title: "My Courses", path: "/instructor/my-courses", icon: BookOpen },
    { title: "Create Course", path: "/instructor/create-course", icon: PlusCircle },
    { title: "Manage Quizzes", path: "/instructor/quizzes", icon: ClipboardList },
    { title: "Mark Attendance", path: "/instructor/attendance", icon: CalendarCheck },
    { title: "My Students", path: "/instructor/students", icon: Users },
    { title: "Notifications", path: "/instructor/notifications", icon: Bell },
    { title: "Profile", path: "/instructor/profile", icon: User },
  ];

  // ADMIN MENU
  const adminMenu = [
    { title: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Manage Users", path: "/admin/users", icon: Users },
    { title: "Manage Courses", path: "/admin/courses", icon: BookOpen },
    { title: "Settings", path: "/admin/settings", icon: Settings },
  ];

  const menuItems =
    role === "admin"
      ? adminMenu
      : role === "instructor"
      ? instructorMenu
      : studentMenu;

  const isActive = (path) =>
    location.pathname === path ||
    location.pathname.startsWith(path + "/");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const closeMobileMenu = () => setMobileOpen(false);

  return (
    <>
      <button
        className="sidebar-mobile-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle sidebar"
      >
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMobileMenu}
        />
      )}

      <aside
        className={`edu-sidebar ${
          mobileOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <GraduationCap size={34} />
          </div>

          <div>
            <h2>Edu<span>Pro</span></h2>
            <p>Learn. Grow. Succeed.</p>
          </div>

          <button
            className="sidebar-close"
            onClick={closeMobileMenu}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-title">
          MAIN MENU
        </div>

        <nav className="sidebar-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMobileMenu}
                className={`sidebar-link ${
                  active ? "active" : ""
                }`}
              >
                <Icon size={19} />
                <span>{item.title}</span>

                {active && (
                  <ChevronRight
                    size={16}
                    className="sidebar-arrow"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <div className="promo-icon">
              <GraduationCap size={25} />
            </div>

            <h4>Keep Learning!</h4>
            <p>Build your skills and achieve your goals.</p>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

          <div className="sidebar-footer">
            <span>EduPro v1.0</span>
            <span>© 2026</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
