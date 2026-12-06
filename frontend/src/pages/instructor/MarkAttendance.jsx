
import React, { useEffect, useMemo, useState } from "react";
import api from "../../services/api";


const MarkAttendance = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [records, setRecords] = useState([]);

  const [date, setDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );

  const [activeTab, setActiveTab] = useState("mark");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses/my-courses");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.courses || response.data.data || [];

      setCourses(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async (courseId) => {
    if (!courseId) {
      setStudents([]);
      setAttendance({});
      setRecords([]);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await api.get(
        `/enrollments/course/${courseId}/students`
      );

      const data = response.data.students || [];

      setStudents(data);

      const initial = {};
      data.forEach((student) => {
        initial[student.studentId] = "Present";
      });

      setAttendance(initial);
    } catch (err) {
      setStudents([]);
      setError(
        err.response?.data?.message ||
        "Unable to load enrolled students."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseAttendance = async () => {
    if (!selectedCourse) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/attendance/course/${selectedCourse}`
      );

      const data =
        response.data.records ||
        response.data.attendance ||
        response.data.data ||
        [];

      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      setRecords([]);
      setError(
        err.response?.data?.message ||
        "Unable to load attendance history."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCourseChange = async (e) => {
    const courseId = e.target.value;

    setSelectedCourse(courseId);
    setStudents([]);
    setRecords([]);
    setAttendance({});
    setMessage("");
    setError("");

    if (courseId) {
      await fetchStudents(courseId);
    }
  };

  const handleAttendanceChange = (studentId, status) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const markAll = (status) => {
    const updated = {};

    students.forEach((student) => {
      updated[student.studentId] = status;
    });

    setAttendance(updated);
  };

  const handleSaveAttendance = async () => {
    if (!selectedCourse) {
      setError("Please select a course.");
      return;
    }

    if (students.length === 0) {
      setError("No enrolled students found.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const attendanceRecords = students.map((student) => ({
        studentId: student.studentId,
        status: attendance[student.studentId] || "Absent",
      }));

      const response = await api.post("/attendance", {
        courseId: selectedCourse,
        date,
        attendance: attendanceRecords,
      });

      setMessage(
        response.data.message || "Attendance saved successfully!"
      );

      if (activeTab === "history") {
        await fetchCourseAttendance();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to save attendance."
      );
    } finally {
      setSaving(false);
    }
  };

  const presentCount = students.filter(
    (student) =>
      attendance[student.studentId] === "Present"
  ).length;

  const absentCount = students.length - presentCount;

  const percentage = students.length
    ? Math.round((presentCount / students.length) * 100)
    : 0;

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const recordDate = new Date(record.date)
        .toLocaleDateString("en-CA");

      return recordDate === date;
    });
  }, [records, date]);

  const selectedCourseName =
    courses.find((course) => course._id === selectedCourse)?.title || "";

  return (
    <div className="mark-attendance-page">

      {/* HEADER */}
      <div className="attendance-header">
        <div>
          <span className="attendance-eyebrow">
            INSTRUCTOR PANEL
          </span>
          <h1>Attendance Management</h1>
          <p>
            Manage, monitor and review your students' attendance.
          </p>
        </div>
      </div>

      {/* COURSE AND DATE */}
      <div className="attendance-controls">

        <div className="attendance-field">
          <label>Select Course</label>

          <select
            value={selectedCourse}
            onChange={handleCourseChange}
            disabled={loading}
          >
            <option value="">Choose a course</option>

            {courses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>

        <div className="attendance-field">
          <label>Attendance Date</label>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

      </div>

      {error && (
        <div className="attendance-error">{error}</div>
      )}

      {message && (
        <div className="attendance-success">{message}</div>
      )}

      {/* DASHBOARD */}
      {selectedCourse && (
        <>
          <div className="attendance-welcome">
            <div>
              <h2>{selectedCourseName}</h2>
              <p>Course attendance overview</p>
            </div>

            <span className="attendance-date-label">
              {date}
            </span>
          </div>

          {/* STATISTICS */}
          <div className="attendance-stats">

            <div className="attendance-stat">
              <span>Total Students</span>
              <h2>{students.length}</h2>
              <small>Enrolled students</small>
            </div>

            <div className="attendance-stat present-stat">
              <span>Present Today</span>
              <h2>{presentCount}</h2>
              <small>Marked present</small>
            </div>

            <div className="attendance-stat absent-stat">
              <span>Absent Today</span>
              <h2>{absentCount}</h2>
              <small>Marked absent</small>
            </div>

            <div className="attendance-stat percentage-stat">
              <span>Present Percentage</span>
              <h2>{percentage}%</h2>
              <small>Current selection</small>
            </div>

          </div>

          {/* TABS */}
          <div className="attendance-tabs">

            <button
              className={activeTab === "mark" ? "active" : ""}
              onClick={() => setActiveTab("mark")}
            >
              Mark Attendance
            </button>

            <button
              className={activeTab === "history" ? "active" : ""}
              onClick={() => {
                setActiveTab("history");
                fetchCourseAttendance();
              }}
            >
              Attendance History
            </button>

          </div>

          {/* MARK ATTENDANCE */}
          {activeTab === "mark" && (
            <div className="attendance-list-card">

              <div className="attendance-list-header">
                <div>
                  <h2>Enrolled Students</h2>
                  <p>
                    Select Present or Absent for each student.
                  </p>
                </div>

                <div className="attendance-bulk-actions">
                  <button
                    type="button"
                    onClick={() => markAll("Present")}
                  >
                    All Present
                  </button>

                  <button
                    type="button"
                    onClick={() => markAll("Absent")}
                  >
                    All Absent
                  </button>
                </div>
              </div>

              {loading ? (
                <p className="attendance-empty">
                  Loading students...
                </p>
              ) : students.length === 0 ? (
                <p className="attendance-empty">
                  No students enrolled in this course.
                </p>
              ) : (
                <div className="attendance-table-wrapper">
                  <table className="attendance-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Student Name</th>
                        <th>Email</th>
                        <th>Attendance Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {students.map((student, index) => (
                        <tr key={student.studentId}>
                          <td>{index + 1}</td>
                          <td>{student.name}</td>
                          <td>{student.email}</td>

                          <td>
                            <div className="attendance-actions">

                              <button
                                type="button"
                                className={
                                  attendance[student.studentId] === "Present"
                                    ? "present-btn active"
                                    : "present-btn"
                                }
                                onClick={() =>
                                  handleAttendanceChange(
                                    student.studentId,
                                    "Present"
                                  )
                                }
                              >
                                Present
                              </button>

                              <button
                                type="button"
                                className={
                                  attendance[student.studentId] === "Absent"
                                    ? "absent-btn active"
                                    : "absent-btn"
                                }
                                onClick={() =>
                                  handleAttendanceChange(
                                    student.studentId,
                                    "Absent"
                                  )
                                }
                              >
                                Absent
                              </button>

                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {students.length > 0 && (
                <div className="attendance-save-area">
                  <button
                    type="button"
                    onClick={handleSaveAttendance}
                    disabled={saving || loading}
                  >
                    {saving ? "Saving..." : "Save Attendance"}
                  </button>
                </div>
              )}

            </div>
          )}

          {/* ATTENDANCE HISTORY */}
          {activeTab === "history" && (
            <div className="attendance-list-card">

              <div className="attendance-list-header">
                <div>
                  <h2>Daily Attendance Records</h2>
                  <p>
                    Attendance records for {date}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fetchCourseAttendance}
                  className="attendance-refresh-btn"
                >
                  Refresh Records
                </button>
              </div>

              {loading ? (
                <p className="attendance-empty">
                  Loading attendance history...
                </p>
              ) : filteredRecords.length === 0 ? (
                <p className="attendance-empty">
                  No attendance records found for this date.
                </p>
              ) : (
                <div className="attendance-table-wrapper">
                  <table className="attendance-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Student</th>
                        <th>Email</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredRecords.map((record, index) => {
                        const student =
                          record.student || record.studentId || {};

                        return (
                          <tr key={record._id || index}>
                            <td>{index + 1}</td>
                            <td>
                              {student.name || student.fullName || "Student"}
                            </td>
                            <td>{student.email || "N/A"}</td>
                            <td>
                              {new Date(record.date).toLocaleDateString()}
                            </td>
                            <td>
                              <span
                                className={
                                  record.status === "Present"
                                    ? "attendance-status present"
                                    : "attendance-status absent"
                                }
                              >
                                {record.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          )}
        </>
      )}

      {!selectedCourse && !loading && (
        <div className="attendance-empty-card">
          <h2>Select a Course</h2>
          <p>
            Select one of your courses to manage student attendance.
          </p>
        </div>
      )}

    </div>
  );
};

export default MarkAttendance;
