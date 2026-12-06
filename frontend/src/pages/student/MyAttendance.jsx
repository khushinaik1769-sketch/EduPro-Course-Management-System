import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";

function MyAttendance() {
  const [attendance, setAttendance] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const [attendanceResponse, enrollmentResponse] =
        await Promise.all([
          api.get("/attendance/my-attendance"),
          api.get("/enrollments/my-enrollments"),
        ]);

      const attendanceData =
        attendanceResponse.data.data || attendanceResponse.data;

      const enrollmentData =
        enrollmentResponse.data.enrollments ||
        enrollmentResponse.data.data ||
        enrollmentResponse.data;

      setAttendance(attendanceData);
      setEnrolledCourses(
        Array.isArray(enrollmentData) ? enrollmentData : []
      );
    } catch (err) {
      console.error("Attendance loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load attendance records."
      );
    } finally {
      setLoading(false);
    }
  };

  const getCourse = (record) => {
    if (record.course && typeof record.course === "object") {
      return record.course;
    }

    if (record.courseId && typeof record.courseId === "object") {
      return record.courseId;
    }

    return {};
  };

  const getCourseId = (course) =>
    String(course?._id || course?.id || "");

  const getCourseName = (record) => {
    const course = getCourse(record);

    return (
      course.title ||
      record.courseName ||
      "Course name unavailable"
    );
  };

  const getDateKey = (date) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const records = attendance?.records || [];
  const courseSummary = attendance?.courseSummary || [];
  const summary = attendance?.summary || {};

  // Include all enrolled courses and courses found in attendance.
  const allCourses = useMemo(() => {
    const coursesMap = new Map();

    enrolledCourses.forEach((enrollment) => {
      const course = enrollment.course || enrollment.courseId || {};

      if (course._id || course.id) {
        coursesMap.set(getCourseId(course), course);
      }
    });

    courseSummary.forEach((item) => {
      const course = item.course || item.courseId || item;

      if (course._id || course.id) {
        coursesMap.set(getCourseId(course), course);
      }
    });

    records.forEach((record) => {
      const course = getCourse(record);

      if (course._id || course.id) {
        coursesMap.set(getCourseId(course), course);
      }
    });

    return Array.from(coursesMap.values());
  }, [enrolledCourses, courseSummary, records]);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const course = getCourse(record);
      const courseId = getCourseId(course);

      const matchesCourse =
        selectedCourse === "all" ||
        courseId === selectedCourse;

      const matchesDate =
        !selectedDate ||
        getDateKey(record.date) === selectedDate;

      return matchesCourse && matchesDate;
    });
  }, [records, selectedCourse, selectedDate]);

  const groupedByDate = useMemo(() => {
    const groups = {};

    filteredRecords.forEach((record) => {
      const dateKey = getDateKey(record.date);

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }

      groups[dateKey].push(record);
    });

    return Object.entries(groups).sort(
      ([dateA], [dateB]) => dateB.localeCompare(dateA)
    );
  }, [filteredRecords]);

  const totalClasses =
    summary.totalClasses ??
    summary.total ??
    records.length;

  const presentCount =
    summary.present ??
    summary.presentCount ??
    records.filter((r) => r.status === "Present").length;

  const absentCount =
    summary.absent ??
    summary.absentCount ??
    records.filter((r) => r.status === "Absent").length;

  const overallPercentage =
    summary.percentage ??
    summary.attendancePercentage ??
    (totalClasses > 0
      ? Math.round((presentCount / totalClasses) * 100)
      : 0);

  if (loading) {
    return (
      <div className="my-attendance-page">
        <div className="attendance-loading">
          Loading your attendance...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-attendance-page">
        <div className="attendance-error">
          <p>{error}</p>
          <button onClick={fetchAttendance}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="my-attendance-page">
      <div className="attendance-page-header">
        <div>
          <span className="attendance-eyebrow">
            STUDENT OVERVIEW
          </span>
          <h1>My Attendance</h1>
          <p>
            View your daily attendance and course-wise records.
          </p>
        </div>

        <button
          className="attendance-refresh-button"
          onClick={fetchAttendance}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Overall Summary */}
      <div className="attendance-summary-grid">
        <div className="attendance-summary-card">
          <span>Total Classes</span>
          <h2>{totalClasses}</h2>
        </div>

        <div className="attendance-summary-card present-summary">
          <span>Present</span>
          <h2>{presentCount}</h2>
        </div>

        <div className="attendance-summary-card absent-summary">
          <span>Absent</span>
          <h2>{absentCount}</h2>
        </div>

        <div className="attendance-summary-card percentage-summary">
          <span>Overall Attendance</span>
          <h2>{overallPercentage}%</h2>
        </div>
      </div>

      {/* Course-wise Summary */}
      <section className="attendance-content-section">
        <div className="attendance-section-title">
          <div>
            <h2>Course-wise Attendance</h2>
            <p>Attendance percentage for each enrolled course.</p>
          </div>
        </div>

        {allCourses.length === 0 ? (
          <div className="attendance-empty">
            No enrolled courses found.
          </div>
        ) : (
          <div className="attendance-course-grid">
            {allCourses.map((course, index) => {
              const courseId = getCourseId(course);

              const courseData = courseSummary.find((item) => {
                const itemCourse = item.course || item.courseId || item;
                return getCourseId(itemCourse) === courseId;
              });

              const courseRecords = records.filter(
                (record) =>
                  getCourseId(getCourse(record)) === courseId
              );

              const total =
                courseData?.totalClasses ??
                courseData?.total ??
                courseRecords.length;

              const present =
                courseData?.present ??
                courseData?.presentCount ??
                courseRecords.filter(
                  (r) => r.status === "Present"
                ).length;

              const absent =
                courseData?.absent ??
                courseData?.absentCount ??
                courseRecords.filter(
                  (r) => r.status === "Absent"
                ).length;

              const percentage =
                courseData?.percentage ??
                courseData?.attendancePercentage ??
                (total > 0
                  ? Math.round((present / total) * 100)
                  : 0);

              return (
                <div
                  className="attendance-course-card"
                  key={courseId || index}
                >
                  <div className="attendance-course-card-top">
                    <h3>{course.title || "Course"}</h3>
                    <strong>{percentage}%</strong>
                  </div>

                  <div className="attendance-progress-track">
                    <div
                      className="attendance-progress-fill"
                      style={{
                        width: `${Math.min(100, Math.max(0, percentage))}%`,
                      }}
                    />
                  </div>

                  <div className="attendance-course-counts">
                    <span>Total: {total}</span>
                    <span className="attendance-present-text">
                      Present: {present}
                    </span>
                    <span className="attendance-absent-text">
                      Absent: {absent}
                    </span>
                  </div>

                  <button
                    className="attendance-view-course"
                    onClick={() => {
                      setSelectedCourse(courseId);
                      setSelectedDate("");
                      document
                        .getElementById("daily-attendance")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    View Course Records →
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Daily Attendance */}
      <section
        className="attendance-content-section"
        id="daily-attendance"
      >
        <div className="attendance-section-title">
          <div>
            <h2>Daily Attendance History</h2>
            <p>
              See the date and course for every attendance record.
            </p>
          </div>
        </div>

        <div className="attendance-filters">
          <div className="attendance-filter-field">
            <label htmlFor="attendance-course-filter">
              Select Course
            </label>

            <select
              id="attendance-course-filter"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
            >
              <option value="all">All Courses</option>

              {allCourses.map((course, index) => (
                <option
                  key={getCourseId(course) || index}
                  value={getCourseId(course)}
                >
                  {course.title || "Course"}
                </option>
              ))}
            </select>
          </div>

          <div className="attendance-filter-field">
            <label htmlFor="attendance-date-filter">
              Select Date
            </label>

            <input
              id="attendance-date-filter"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          <button
            className="attendance-clear-filter"
            onClick={() => {
              setSelectedCourse("all");
              setSelectedDate("");
            }}
          >
            Clear Filters
          </button>
        </div>

        <div className="attendance-record-count">
          Showing {filteredRecords.length} attendance records
        </div>

        {groupedByDate.length === 0 ? (
          <div className="attendance-empty">
            No attendance records found for this selection.
          </div>
        ) : (
          groupedByDate.map(([date, dayRecords]) => (
            <div className="attendance-day-group" key={date}>
              <div className="attendance-day-heading">
                <h3>{formatDate(date)}</h3>
                <span>
                  {dayRecords.length}{" "}
                  {dayRecords.length === 1 ? "record" : "records"}
                </span>
              </div>

              <div className="attendance-table-wrapper">
                <table className="attendance-record-table">
                  <thead>
                    <tr>
                      <th>Course Name</th>
                      <th>Attendance Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dayRecords.map((record, index) => (
                      <tr key={record._id || index}>
                        <td>{getCourseName(record)}</td>
                        <td>{formatDate(record.date)}</td>
                        <td>
                          <span
                            className={`attendance-status ${
                              record.status === "Present"
                                ? "attendance-status-present"
                                : "attendance-status-absent"
                            }`}
                          >
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default MyAttendance;