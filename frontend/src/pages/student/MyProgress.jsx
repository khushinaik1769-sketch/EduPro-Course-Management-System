
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Award,
  TrendingUp,
  ArrowRight,
  RefreshCw,
  GraduationCap,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import ProgressBar from "../../components/ProgressBar";
import api from "../../services/api";

function MyProgress() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/enrollments/my-enrollments");

      const data = response.data.enrollments || response.data;
      setEnrollments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your learning progress."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const totalCourses = enrollments.length;

  const completedCourses = enrollments.filter(
    (item) => Number(item.progress || 0) >= 100
  ).length;

  const overallProgress =
    totalCourses > 0
      ? Math.round(
          enrollments.reduce(
            (total, item) => total + Number(item.progress || 0),
            0
          ) / totalCourses
        )
      : 0;

  const activeCourses = enrollments.filter(
    (item) => Number(item.progress || 0) < 100
  );

  return (
    <div className="student-dashboard">
      <Sidebar role="student" />

      <div className="student-dashboard-main">
        <Navbar />

        <div className="student-dashboard-content">
          <div className="student-welcome">
            <div>
              <span className="student-welcome-label">
                YOUR LEARNING PERFORMANCE
              </span>

              <h1>My Learning Progress 📈</h1>

              <p>
                Track your course completion and continue your learning journey.
              </p>
            </div>

            <div className="student-welcome-icon">
              <GraduationCap size={42} />
            </div>
          </div>

          {error && (
            <div className="student-error">
              <span>{error}</span>
              <button onClick={fetchProgress}>
                <RefreshCw size={15} /> Retry
              </button>
            </div>
          )}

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
                <h2>{loading ? "--" : `${overallProgress}%`}</h2>
                <span>Average course progress</span>
              </div>
            </div>
          </div>

          <div className="student-overall-card">
            <div className="student-overall-info">
              <div>
                <h2>Overall Learning Progress</h2>
                <p>Your progress across all enrolled courses.</p>
              </div>

              <div className="student-overall-percentage">
                {loading ? "--" : `${overallProgress}%`}
              </div>
            </div>

            <div className="student-overall-track">
              <div
                className="student-overall-fill"
                style={{ width: `${loading ? 0 : overallProgress}%` }}
              />
            </div>

            <div className="student-overall-footer">
              <span>{completedCourses} completed</span>
              <span>{activeCourses.length} in progress</span>
            </div>
          </div>

          <div className="student-section-header">
            <div>
              <h2>Course-wise Progress</h2>
              <p>Check your progress in each enrolled course.</p>
            </div>
          </div>

          {loading ? (
            <div className="student-empty-state">
              Loading your progress...
            </div>
          ) : enrollments.length === 0 ? (
            <div className="student-empty-state">
              <BookOpen size={42} />
              <h3>No enrolled courses yet</h3>
              <p>Enroll in a course to start tracking your progress.</p>
              <Link
                to="/student/courses"
                className="student-explore-btn"
              >
                Explore Courses <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="student-courses-grid">
              {enrollments.map((enrollment) => {
                const course =
                  enrollment.course || enrollment.courseId || {};

                const progress = Math.min(
                  100,
                  Math.max(0, Number(enrollment.progress || 0))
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

                      <h3>{course.title || "Untitled Course"}</h3>

                      <p>
                        By {course.instructor?.name || "Instructor"}
                      </p>

                      <ProgressBar
                        progress={progress}
                        title="Course Progress"
                        showLabel={true}
                        showIcon={false}
                      />

                      <p>
                        Status:{" "}
                        {progress >= 100
                          ? "Completed"
                          : progress > 0
                          ? "In Progress"
                          : "Not Started"}
                      </p>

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
        </div>
      </div>
    </div>
  );
}

export default MyProgress;
