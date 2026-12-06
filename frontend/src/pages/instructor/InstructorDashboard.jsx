
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Users,
  IndianRupee,
  Plus,
  ArrowUpRight,
  GraduationCap,
  Clock,
  Video,
  FileText,
  Settings,
  CalendarCheck,
  ClipboardList,
} from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

const InstructorDashboard = () => {
  const [courses, setCourses] = useState([]);

  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses/my-courses");

      const courseData = Array.isArray(response.data)
        ? response.data
        : response.data.courses || [];

      setCourses(courseData);

      const totalStudents = courseData.reduce(
        (total, course) =>
          total +
          (course.students?.length || course.enrolledStudents || 0),
        0
      );

      const totalRevenue = courseData.reduce(
        (total, course) =>
          total + Number(course.revenue || 0),
        0
      );

      setStats({
        totalCourses: courseData.length,
        totalStudents,
        totalRevenue,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="instructor-dashboard">
      <Sidebar role="instructor" />

      <main className="instructor-main">
        <Navbar />

        <div className="instructor-content">

          {/* PAGE HEADER */}
          <div className="instructor-header">
            <div>
              <span className="dashboard-label">
                INSTRUCTOR PANEL
              </span>

              <h1>Instructor Dashboard</h1>

              <p>
                Manage your courses, lessons, videos and study materials.
              </p>
            </div>

            {/* HEADER ACTION BUTTONS */}
            <div className="instructor-header-actions">

              {/* MANAGE QUIZZES BUTTON */}
              <Link
                to="/instructor/quizzes"
                className="create-course-btn"
              >
                <ClipboardList size={19} />
                Manage Quizzes
              </Link>

              {/* MARK ATTENDANCE BUTTON */}
              <Link
                to="/instructor/attendance"
                className="create-course-btn"
              >
                <CalendarCheck size={19} />
                Mark Attendance
              </Link>

              {/* CREATE COURSE BUTTON */}
              <Link
                to="/instructor/create-course"
                className="create-course-btn"
              >
                <Plus size={19} />
                Create Course
              </Link>

            </div>
          </div>

          {/* STATISTICS */}
          <div className="instructor-stats-grid">

            <div className="instructor-stat-card">
              <div className="instructor-stat-icon blue">
                <BookOpen size={23} />
              </div>

              <div>
                <p>Total Courses</p>
                <h2>{stats.totalCourses}</h2>
                <span>Courses created by you</span>
              </div>
            </div>

            <div className="instructor-stat-card">
              <div className="instructor-stat-icon purple">
                <Users size={23} />
              </div>

              <div>
                <p>Total Students</p>
                <h2>{stats.totalStudents}</h2>
                <span>Students enrolled</span>
              </div>
            </div>

            <div className="instructor-stat-card">
              <div className="instructor-stat-icon green">
                <IndianRupee size={23} />
              </div>

              <div>
                <p>Total Revenue</p>
                <h2>
                  ₹{stats.totalRevenue.toLocaleString("en-IN")}
                </h2>
                <span>Reported course revenue</span>
              </div>
            </div>

          </div>

          {/* COURSES SECTION */}
          <section className="instructor-courses-section">

            <div className="instructor-section-header">
              <div>
                <h2>My Courses</h2>
                <p>Manage and monitor your courses.</p>
              </div>

              <Link to="/instructor/my-courses">
                View All <ArrowUpRight size={17} />
              </Link>
            </div>

            {loading ? (
              <div className="instructor-message">
                Loading courses...
              </div>
            ) : error ? (
              <div className="instructor-message instructor-error">
                {error}
              </div>
            ) : courses.length === 0 ? (
              <div className="instructor-empty">
                <GraduationCap size={45} />

                <h3>No Courses Yet</h3>

                <p>
                  Start sharing your knowledge by creating your first course.
                </p>

                <Link
                  to="/instructor/create-course"
                  className="create-course-btn"
                >
                  <Plus size={18} />
                  Create Your First Course
                </Link>
              </div>
            ) : (
              <div className="instructor-course-grid">

                {courses.slice(0, 4).map((course) => {
                  const courseId = course._id || course.id;

                  const lessonCount =
                    (course.lessons?.length || 0) +
                    (course.modules || []).reduce(
                      (total, module) =>
                        total + (module.lessons?.length || 0),
                      0
                    );

                  return (
                    <div
                      className="instructor-course-card"
                      key={courseId}
                    >

                      {/* COURSE IMAGE */}
                      <div className="instructor-course-image">
                        {course.thumbnail ? (
                          <img
                            src={course.thumbnail}
                            alt={course.title}
                          />
                        ) : (
                          <GraduationCap size={45} />
                        )}
                      </div>

                      {/* COURSE DETAILS */}
                      <div className="instructor-course-info">

                        <span className="instructor-course-category">
                          {course.category || "General"}
                        </span>

                        <h3>{course.title}</h3>

                        <div className="instructor-course-meta">
                          <span>
                            <Users size={15} />
                            {course.students?.length ||
                              course.enrolledStudents ||
                              0} Students
                          </span>

                          <span>
                            <Clock size={15} />
                            {course.duration || "N/A"}
                          </span>
                        </div>

                        <div className="instructor-course-meta">
                          <span>
                            <BookOpen size={15} />
                            {lessonCount} Lessons
                          </span>

                          <span>
                            <Video size={15} />
                            Video Lessons
                          </span>
                        </div>

                        <div className="instructor-course-footer">
                          <strong>
                            ₹{Number(course.price || 0).toLocaleString("en-IN")}
                          </strong>

                          <Link
                            to={`/instructor/edit-course/${courseId}`}
                          >
                            Edit <ArrowUpRight size={15} />
                          </Link>
                        </div>

                        {/* MANAGE CONTENT BUTTON */}
                        <Link
                          to={`/instructor/course-content/${courseId}`}
                          className="manage-content-btn"
                        >
                          <Settings size={17} />
                          Manage Content
                          <ArrowUpRight size={16} />
                        </Link>

                        <div className="instructor-content-options">
                          <span>
                            <Video size={15} />
                            Add Videos
                          </span>

                          <span>
                            <FileText size={15} />
                            Add Notes & PDFs
                          </span>
                        </div>

                      </div>
                    </div>
                  );
                })}

              </div>
            )}

          </section>

        </div>
      </main>
    </div>
  );
};

export default InstructorDashboard;
