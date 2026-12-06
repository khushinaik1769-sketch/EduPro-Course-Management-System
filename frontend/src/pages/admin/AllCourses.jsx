
import { useEffect, useState } from "react";
import {
  BookOpen,
  Search,
  RefreshCw,
  GraduationCap,
  IndianRupee,
  Star,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import api from "../../services/api";

const AllCourses = () => {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const categories = [
    ...new Set(
      courses
        .map((course) => course.category)
        .filter(Boolean)
    ),
  ];

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title?.toLowerCase().includes(search.toLowerCase()) ||
      course.instructor?.name
        ?.toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      category === "all" || course.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="admin-courses-layout">
      <Sidebar role="admin" />

      <div className="admin-courses-main">
        <Navbar />

        <main className="admin-courses-content">
          <div className="admin-courses-heading">
            <div>
              <span className="admin-courses-label">
                <BookOpen size={15} />
                COURSE MANAGEMENT
              </span>

              <h1>All Courses</h1>

              <p>
                View and monitor all courses available on EduPro.
              </p>
            </div>

            <button
              className="admin-courses-refresh"
              onClick={fetchCourses}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          <div className="admin-courses-summary">
            <div className="admin-courses-summary-icon">
              <BookOpen size={25} />
            </div>

            <div>
              <p>Total Courses</p>
              <h2>{loading ? "..." : courses.length}</h2>
            </div>
          </div>

          <section className="admin-courses-filter-panel">
            <div className="admin-courses-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search course or instructor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">All Categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </section>

          {error && (
            <div className="admin-courses-error">
              {error}
              <button onClick={fetchCourses}>Try Again</button>
            </div>
          )}

          {loading ? (
            <div className="admin-courses-empty">
              Loading courses...
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="admin-courses-empty">
              <BookOpen size={40} />
              <h3>No courses found</h3>
              <p>Try changing your search or category filter.</p>
            </div>
          ) : (
            <div className="admin-all-courses-grid">
              {filteredCourses.map((course) => (
                <article
                  className="admin-course-card"
                  key={course._id || course.id}
                >
                  <div className="admin-course-card-image">
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                      />
                    ) : (
                      <BookOpen size={42} />
                    )}

                    <span>
                      {course.category || "General"}
                    </span>
                  </div>

                  <div className="admin-course-card-body">
                    <h3>{course.title}</h3>

                    <p className="admin-course-description">
                      {course.description ||
                        "No course description available."}
                    </p>

                    <div className="admin-course-instructor">
                      <GraduationCap size={16} />
                      <span>
                        {course.instructor?.name ||
                          course.instructor ||
                          "Instructor"}
                      </span>
                    </div>

                    <div className="admin-course-meta">
                      <span>
                        <Star size={15} />
                        {course.rating || "New"}
                      </span>

                      <span>
                        <IndianRupee size={15} />
                        {course.price ?? 0}
                      </span>
                    </div>

                    <div className="admin-course-card-footer">
                      <span>
                        {course.duration || "Duration not specified"}
                      </span>

                      <span className="admin-course-level">
                        {course.level || "Beginner"}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AllCourses;
