
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Award,
  Clock,
  TrendingUp,
  ArrowRight,
  GraduationCap,
  RefreshCw,
  CalendarCheck,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import ProgressBar from "../../components/ProgressBar";
import api from "../../services/api";

function StudentDashboard() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/enrollments/my-enrollments"
      );

      const data =
        response.data.enrollments || response.data;

      setEnrollments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Dashboard Statistics
  const totalCourses = enrollments.length;

  const completedCourses = enrollments.filter(
    (item) => Number(item.progress || 0) >= 100
  ).length;

  const overallProgress =
    totalCourses > 0
      ? Math.round(
          enrollments.reduce(
            (total, item) =>
              total + Number(item.progress || 0),
            0
          ) / totalCourses
        )
      : 0;

  const activeCourses = enrollments.filter(
    (item) => Number(item.progress || 0) < 100
  );

  const totalLearningHours = enrollments.reduce(
    (total, item) =>
      total + Number(item.learningHours || 0),
    0
  );

  const recentCourses = enrollments.slice(0, 4);

  return (
    <div className="student-dashboard">
      <Sidebar role="student" />

      <div className="student-dashboard-main">
        <Navbar />

        <div className="student-dashboard-content">

          {/* Welcome Section */}
          <div className="student-welcome">
            <div>
              <span className="student-welcome-label">
                STUDENT OVERVIEW
              </span>

              <h1>Welcome Back, Learner! 👋</h1>

              <p>
                Continue your learning journey and achieve
                your goals.
              </p>
            </div>

            <div className="student-welcome-icon">
              <GraduationCap size={42} />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="student-error">
              <span>{error}</span>

              <button onClick={fetchDashboard}>
                <RefreshCw size={15} />
                Retry
              </button>
            </div>
          )}

          {/* Statistics */}
          <div className="student-stats-grid">

            <div className="student-stat-card">
              <div className="student-stat-icon blue">
                <BookOpen size={23} />
              </div>

              <div>
                <p>Total Enrolled</p>
                <h2>{loading ? "--" : totalCourses}</h2>
                <span>Courses enrolled</span>
              </div>
            </div>

            <div className="student-stat-card">
              <div className="student-stat-icon green">
                <Award size={23} />
              </div>

              <div>
                <p>Completed</p>
                <h2>{loading ? "--" : completedCourses}</h2>
                <span>Courses completed</span>
              </div>
            </div>

            <div className="student-stat-card">
              <div className="student-stat-icon purple">
                <TrendingUp size={23} />
              </div>

              <div>
                <p>Overall Progress</p>
                <h2>
                  {loading ? "--" : `${overallProgress}%`}
                </h2>
                <span>Average course progress</span>
              </div>
            </div>

            <div className="student-stat-card">
              <div className="student-stat-icon orange">
                <Clock size={23} />
              </div>

              <div>
                <p>Learning Hours</p>
                <h2>
                  {loading ? "--" : totalLearningHours}
                </h2>
                <span>Hours spent learning</span>
              </div>
            </div>

          </div>

          {/* My Attendance Card */}
          <div className="student-attendance-dashboard-card">
            <div className="student-attendance-dashboard-icon">
              <CalendarCheck size={28} />
            </div>

            <div className="student-attendance-dashboard-info">
              <h2>My Attendance</h2>

              <p>
                Track your daily attendance and check your
                course-wise Present and Absent records.
              </p>
            </div>

            <Link
              to="/student/attendance"
              className="student-attendance-dashboard-btn"
            >
              View Attendance
              <ArrowRight size={17} />
            </Link>
          </div>

          {/* Overall Progress */}
          <div className="student-overall-card">
            <div className="student-overall-info">
              <div>
                <h2>Your Learning Progress</h2>
                <p>
                  Track your overall learning performance.
                </p>
              </div>

              <div className="student-overall-percentage">
                {loading ? "--" : `${overallProgress}%`}
              </div>
            </div>

            <div className="student-overall-track">
              <div
                className="student-overall-fill"
                style={{
                  width: `${loading ? 0 : overallProgress}%`,
                }}
              />
            </div>

            <div className="student-overall-footer">
              <span>
                {completedCourses} courses completed
              </span>

              <span>
                {activeCourses.length} courses in progress
              </span>
            </div>
          </div>

          {/* Recent Courses */}
          <div className="student-section-header">
            <div>
              <h2>My Recent Courses</h2>
              <p>Pick up where you left off.</p>
            </div>

            <Link
              to="/student/my-learning"
              className="student-view-all"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="student-empty-state">
              Loading your courses...
            </div>
          ) : recentCourses.length === 0 ? (
            <div className="student-empty-state">
              <BookOpen size={42} />

              <h3>No courses enrolled yet</h3>

              <p>
                Explore available courses and start learning.
              </p>

              <Link
                to="/student/courses"
                className="student-explore-btn"
              >
                Explore Courses
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="student-courses-grid">
              {recentCourses.map((enrollment) => {
                const course =
                  enrollment.course || enrollment.courseId || {};

                const progress = Number(
                  enrollment.progress || 0
                );

                const courseId = course._id || course.id;

                return (
                  <div
                    className="student-course-card"
                    key={enrollment._id || courseId}
                  >
                    <div className="student-course-image">
                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail}
                          alt={course.title || "Course"}
                        />
                      ) : (
                        <div className="student-course-placeholder">
                          <BookOpen size={38} />
                        </div>
                      )}

                      <span className="student-course-level">
                        {course.level || "Course"}
                      </span>
                    </div>

                    <div className="student-course-details">
                      <span className="student-course-category">
                        {course.category || "General"}
                      </span>

                      <h3>
                        {course.title || "Untitled Course"}
                      </h3>

                      <p>
                        By{" "}
                        {course.instructor?.name ||
                          course.instructorName ||
                          "Instructor"}
                      </p>

                      <ProgressBar
                        progress={progress}
                        title="Course Progress"
                        showLabel={true}
                        showIcon={false}
                      />

                      <Link
                        to={
                          courseId
                            ? `/student/progress/${courseId}`
                            : "/student/my-learning"
                        }
                        className="student-continue-btn"
                      >
                        {progress >= 100
                          ? "View Course"
                          : "Continue Learning"}

                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Active Courses */}
          {!loading && activeCourses.length > 0 && (
            <div className="student-bottom-message">
              <div className="student-bottom-icon">
                <TrendingUp size={23} />
              </div>

              <div>
                <h3>Keep Learning!</h3>
                <p>
                  You have {activeCourses.length} active
                  courses. Continue learning to complete them.
                </p>
              </div>

              <Link to="/student/my-learning">
                Continue <ArrowRight size={16} />
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
