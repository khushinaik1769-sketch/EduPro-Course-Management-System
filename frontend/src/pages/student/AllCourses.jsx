
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  Search,
  BookOpen,
  Clock,
  Star,
  Users,
  ArrowRight,
  RefreshCw,
  Filter,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import api from "../../services/api";

function AllCourses() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(
    searchParams.get("search") || ""
  );

  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [enrollingId, setEnrollingId] = useState(null);

  // Fetch Published Courses
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses");

      const data = response.data.courses || response.data;

      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch courses error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Search and Filter Courses
  const filteredCourses = courses.filter((course) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      course.title?.toLowerCase().includes(searchText) ||
      course.description?.toLowerCase().includes(searchText) ||
      course.category?.toLowerCase().includes(searchText) ||
      course.instructor?.name?.toLowerCase().includes(searchText) ||
      course.instructorName?.toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All" || course.category === category;

    const matchesLevel =
      level === "All" || course.level === level;

    return matchesSearch && matchesCategory && matchesLevel;
  });

  // Unique Categories
  const categories = [
    "All",
    ...new Set(
      courses
        .map((course) => course.category)
        .filter(Boolean)
    ),
  ];

  // Handle Enrollment
  const handleEnroll = async (course) => {
    if (!course?._id) {
      alert("Course information is missing!");
      return;
    }

    const coursePrice = Number(course.price || 0);

    // PAID COURSE: Open Demo Payment Page
    if (coursePrice > 0) {
      navigate(`/student/payment/${course._id}`, {
        state: { course },
      });

      return;
    }

    // FREE COURSE: Direct Enrollment
    try {
      setEnrollingId(course._id);

      await api.post("/enrollments", {
        courseId: course._id,
      });

      alert("Successfully enrolled in the free course!");

      await fetchCourses();

      navigate("/student/my-learning");
    } catch (err) {
      console.error("Free enrollment error:", err);

      alert(
        err.response?.data?.message ||
          "Enrollment failed. Please try again."
      );
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="all-courses-page">

      {/* Sidebar */}
      <Sidebar role="student" />

      <div className="all-courses-main">

        {/* Navbar */}
        <Navbar />

        <div className="all-courses-content">

          {/* Page Header */}
          <div className="all-courses-header">

            <div>
              <span className="all-courses-label">
                EXPLORE & LEARN
              </span>

              <h1>Explore Courses</h1>

              <p>
                Discover new skills and learn from expert instructors.
              </p>
            </div>

            <div className="all-courses-header-icon">
              <BookOpen size={35} />
            </div>

          </div>

          {/* Search */}
          <div className="all-courses-search">

            <Search size={20} />

            <input
              type="text"
              placeholder="Search courses by title, category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
              >
                Clear
              </button>
            )}

          </div>

          {/* Filters */}
          <div className="all-courses-filters">

            <div className="all-filter-heading">
              <Filter size={18} />
              <span>Filters</span>
            </div>

            <div className="all-filter-group">
              <label>Category</label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="all-filter-group">
              <label>Level</label>

              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <button
              type="button"
              className="all-reset-btn"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setLevel("All");
              }}
            >
              Reset Filters
            </button>

          </div>

          {/* Course Count */}
          <div className="all-courses-results">

            <div>
              <h2>Available Courses</h2>

              <p>
                Showing {filteredCourses.length} of {courses.length} courses
              </p>
            </div>

            <button
              type="button"
              onClick={fetchCourses}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>

          {/* Error */}
          {error && (
            <div className="all-courses-error">

              <span>{error}</span>

              <button
                type="button"
                onClick={fetchCourses}
              >
                Try Again
              </button>

            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="all-courses-empty">
              Loading courses...
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="all-courses-empty">

              <BookOpen size={45} />

              <h3>No courses found</h3>

              <p>
                Try changing your search or filters.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setLevel("All");
                }}
              >
                Clear Filters
              </button>

            </div>
          ) : (

            /* Course Grid */
            <div className="all-courses-grid">

              {filteredCourses.map((course) => (

                <div
                  className="all-course-card"
                  key={course._id}
                >

                  {/* Thumbnail */}
                  <div className="all-course-image">

                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                      />
                    ) : (
                      <div className="all-course-placeholder">
                        <BookOpen size={42} />
                      </div>
                    )}

                    <span className="all-course-level">
                      {course.level || "Beginner"}
                    </span>

                  </div>

                  {/* Course Details */}
                  <div className="all-course-details">

                    <span className="all-course-category">
                      {course.category || "General"}
                    </span>

                    <h3>{course.title}</h3>

                    <p className="all-course-description">
                      {course.description ||
                        "Explore this course and improve your skills."}
                    </p>

                    <div className="all-course-instructor">

                      Instructor:{" "}

                      {course.instructor?.name ||
                        course.instructorName ||
                        (typeof course.instructor === "string"
                          ? course.instructor
                          : "Expert Instructor")}

                    </div>

                    <div className="all-course-meta">

                      <span>
                        <Clock size={14} />
                        {course.duration || "Flexible"}
                      </span>

                      <span>
                        <Users size={14} />
                        {Array.isArray(course.students)
                          ? course.students.length
                          : course.enrolledStudents || 0}
                      </span>

                      <span>
                        <Star size={14} />
                        {course.rating || "New"}
                      </span>

                    </div>

                    {/* Price and Enroll Button */}
                    <div className="all-course-footer">

                      <div className="all-course-price">

                        {Number(course.price || 0) === 0
                          ? "Free"
                          : `₹${Number(course.price).toLocaleString("en-IN")}`}

                      </div>

                      <button
                        type="button"
                        className="all-enroll-btn"
                        onClick={() => handleEnroll(course)}
                        disabled={enrollingId === course._id}
                      >

                        {enrollingId === course._id
                          ? "Enrolling..."
                          : Number(course.price || 0) > 0
                            ? "Enroll Now"
                            : "Enroll Free"}

                        {enrollingId !== course._id && (
                          <ArrowRight size={15} />
                        )}

                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default AllCourses;
