
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Users,
  Clock,
  BookOpen,
  GraduationCap,
} from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  // Fetch Instructor Courses
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses/my-courses");

      const courseData = Array.isArray(response.data)
        ? response.data
        : response.data.courses || [];

      setCourses(courseData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your courses."
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete Course
  const handleDelete = async (courseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this course?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/courses/${courseId}`);

      setCourses((previousCourses) =>
        previousCourses.filter(
          (course) => course._id !== courseId
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to delete course."
      );
    }
  };

  // Search Courses
  const filteredCourses = courses.filter((course) =>
    `${course.title || ""} ${course.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="my-courses-layout">
      <Sidebar role="instructor" />

      <main className="my-courses-main">
        <Navbar />

        <div className="my-courses-content">
          {/* Header */}
          <div className="my-courses-header">
            <div>
              <span className="dashboard-label">
                COURSE MANAGEMENT
              </span>

              <h1>My Courses</h1>

              <p>
                Manage, edit and track all your created courses.
              </p>
            </div>

            <Link
              to="/instructor/create-course"
              className="create-course-btn"
            >
              <Plus size={19} />
              Create New Course
            </Link>
          </div>

          {/* Search and Count */}
          <div className="my-courses-toolbar">
            <div className="my-courses-search">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search by course name or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="my-courses-count">
              <BookOpen size={18} />
              <span>{filteredCourses.length} Courses</span>
            </div>
          </div>

          {/* Course List */}
          {loading ? (
            <div className="my-courses-message">
              Loading your courses...
            </div>
          ) : error ? (
            <div className="my-courses-message my-courses-error">
              {error}
              <button onClick={fetchCourses}>
                Try Again
              </button>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="my-courses-empty">
              <GraduationCap size={50} />

              <h2>
                {search ? "No Matching Courses" : "No Courses Created Yet"}
              </h2>

              <p>
                {search
                  ? "Try searching with a different course name or category."
                  : "Create your first course and start teaching students."}
              </p>

              {!search && (
                <Link
                  to="/instructor/create-course"
                  className="create-course-btn"
                >
                  <Plus size={18} />
                  Create Course
                </Link>
              )}
            </div>
          ) : (
            <div className="my-courses-grid">
              {filteredCourses.map((course) => {
                const courseId = course._id || course.id;

                return (
                  <div
                    className="my-course-card"
                    key={courseId}
                  >
                    <div className="my-course-image">
                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                        />
                      ) : (
                        <GraduationCap size={45} />
                      )}

                      <span className="my-course-category">
                        {course.category || "General"}
                      </span>
                    </div>

                    <div className="my-course-details">
                      <h3>{course.title}</h3>

                      <p className="my-course-description">
                        {course.description ||
                          "No description available."}
                      </p>

                      <div className="my-course-info">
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

                      <div className="my-course-bottom">
                        <strong>
                          ₹{Number(course.price || 0).toLocaleString("en-IN")}
                        </strong>

                        <div className="my-course-actions">
                          <Link
                            to={`/instructor/edit-course/${courseId}`}
                            className="my-course-edit-btn"
                            title="Edit Course"
                          >
                            <Edit size={16} />
                          </Link>

                          <button
                            type="button"
                            className="my-course-delete-btn"
                            title="Delete Course"
                            onClick={() => handleDelete(courseId)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default MyCourses;
