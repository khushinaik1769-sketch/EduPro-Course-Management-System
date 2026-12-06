
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Clock,
  Search,
  ArrowRight,
  Award,
  RefreshCw,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import ProgressBar from "../../components/ProgressBar";
import api from "../../services/api";

function MyLearning() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Fetch enrolled courses
  const fetchEnrollments = async () => {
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
      console.error("My Learning Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your learning courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  // Filter courses
  const filteredEnrollments = enrollments.filter((item) => {
    const course = item.course || item.courseId || {};
    const progress = Number(item.progress || 0);

    const matchesSearch =
      course.title?.toLowerCase().includes(search.toLowerCase()) ||
      course.category?.toLowerCase().includes(search.toLowerCase());

    let matchesFilter = true;

    if (filter === "In Progress") {
      matchesFilter = progress > 0 && progress < 100;
    } else if (filter === "Not Started") {
      matchesFilter = progress === 0;
    } else if (filter === "Completed") {
      matchesFilter = progress >= 100;
    }

    return matchesSearch && matchesFilter;
  });

  // Statistics
  const completedCount = enrollments.filter(
    (item) => Number(item.progress || 0) >= 100
  ).length;

  const inProgressCount = enrollments.filter((item) => {
    const progress = Number(item.progress || 0);
    return progress > 0 && progress < 100;
  }).length;

  const notStartedCount = enrollments.filter(
    (item) => Number(item.progress || 0) === 0
  ).length;

  return (
    <div className="my-learning-page">
      <Sidebar role="student" />

      <div className="my-learning-main">
        <Navbar />

        <div className="my-learning-content">

          {/* Header */}
          <div className="my-learning-header">
            <div>
              <span className="my-learning-label">
                YOUR LEARNING SPACE
              </span>

              <h1>My Learning</h1>

              <p>
                Manage your enrolled courses and track your
                learning progress.
              </p>
            </div>

            <div className="my-learning-header-icon">
              <BookOpen size={36} />
            </div>
          </div>

          {/* Statistics */}
          <div className="my-learning-stats">

            <div className="my-learning-stat">
              <div className="my-learning-stat-icon blue">
                <BookOpen size={22} />
              </div>

              <div>
                <p>Total Courses</p>
                <h2>{loading ? "--" : enrollments.length}</h2>
              </div>
            </div>

            <div className="my-learning-stat">
              <div className="my-learning-stat-icon orange">
                <Clock size={22} />
              </div>

              <div>
                <p>In Progress</p>
                <h2>{loading ? "--" : inProgressCount}</h2>
              </div>
            </div>

            <div className="my-learning-stat">
              <div className="my-learning-stat-icon green">
                <Award size={22} />
              </div>

              <div>
                <p>Completed</p>
                <h2>{loading ? "--" : completedCount}</h2>
              </div>
            </div>

          </div>

          {/* Search and Filters */}
          <div className="my-learning-toolbar">

            <div className="my-learning-search">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search your courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="my-learning-filter">

              <button
                className={filter === "All" ? "active" : ""}
                onClick={() => setFilter("All")}
              >
                All Courses
              </button>

              <button
                className={
                  filter === "In Progress" ? "active" : ""
                }
                onClick={() => setFilter("In Progress")}
              >
                In Progress
              </button>

              <button
                className={
                  filter === "Not Started" ? "active" : ""
                }
                onClick={() => setFilter("Not Started")}
              >
                Not Started
              </button>

              <button
                className={
                  filter === "Completed" ? "active" : ""
                }
                onClick={() => setFilter("Completed")}
              >
                Completed
              </button>

            </div>
          </div>

          {/* Course List Header */}
          <div className="my-learning-section-header">
            <div>
              <h2>Enrolled Courses</h2>

              <p>
                {filteredEnrollments.length} courses found
              </p>
            </div>

            <Link
              to="/student/courses"
              className="my-learning-explore"
            >
              Explore More <ArrowRight size={16} />
            </Link>
          </div>

          {/* Error */}
          {error && (
            <div className="my-learning-error">
              <span>{error}</span>

              <button onClick={fetchEnrollments}>
                <RefreshCw size={15} /> Retry
              </button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="my-learning-empty">
              Loading your courses...
            </div>
          ) : filteredEnrollments.length === 0 ? (

            /* Empty State */
            <div className="my-learning-empty">
              <BookOpen size={45} />

              <h3>
                {enrollments.length === 0
                  ? "You haven't enrolled in any courses"
                  : "No matching courses found"}
              </h3>

              <p>
                {enrollments.length === 0
                  ? "Explore available courses and start learning today."
                  : "Try another search or filter."}
              </p>

              {enrollments.length === 0 && (
                <Link
                  to="/student/courses"
                  className="my-learning-start-btn"
                >
                  Browse Courses <ArrowRight size={16} />
                </Link>
              )}
            </div>

          ) : (

            /* Enrolled Courses */
            <div className="my-learning-grid">

              {filteredEnrollments.map((enrollment) => {
                const course =
                  enrollment.course || enrollment.courseId || {};

                const progress = Math.min(
                  100,
                  Math.max(0, Number(enrollment.progress || 0))
                );

                const courseId = course._id || course.id;

                return (
                  <div
                    className="my-learning-card"
                    key={enrollment._id || courseId}
                  >

                    {/* Course Image */}
                    <div className="my-learning-image">

                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail}
                          alt={course.title || "Course"}
                        />
                      ) : (
                        <div className="my-learning-placeholder">
                          <BookOpen size={38} />
                        </div>
                      )}

                      <span
                        className={`my-learning-status ${
                          progress >= 100
                            ? "completed"
                            : progress > 0
                            ? "in-progress"
                            : "not-started"
                        }`}
                      >
                        {progress >= 100
                          ? "Completed"
                          : progress > 0
                          ? "In Progress"
                          : "Not Started"}
                      </span>

                    </div>

                    {/* Course Details */}
                    <div className="my-learning-card-body">

                      <span className="my-learning-category">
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

                      <div className="my-learning-duration">
                        <Clock size={14} />
                        {course.duration || "Flexible Duration"}
                      </div>

                      {/* Progress Bar */}
                      <ProgressBar
                        progress={progress}
                        title="Your Progress"
                        showLabel={true}
                        showIcon={false}
                      />

                      {/* START LEARNING BUTTON */}
                      <Link
                        to={
                          courseId
                            ? `/student/learn/${courseId}`
                            : "/student/my-learning"
                        }
                        className="my-learning-continue-btn"
                      >
                        {progress >= 100
                          ? "View Course"
                          : progress > 0
                          ? "Continue Learning"
                          : "Start Learning"}

                        <ArrowRight size={16} />
                      </Link>

                      {/* VIEW PROGRESS BUTTON */}
                      {courseId && (
                        <Link
                          to={`/student/progress/${courseId}`}
                          className="my-learning-explore"
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            marginTop: "12px",
                          }}
                        >
                          View Progress
                          <ArrowRight size={16} />
                        </Link>
                      )}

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

export default MyLearning;
