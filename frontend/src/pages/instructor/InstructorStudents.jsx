
import { useEffect, useState } from "react";
import { Users, BookOpen, Mail, RefreshCw } from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import api from "../../services/api";

const InstructorStudents = () => {
  const [courses, setCourses] = useState([]);
  const [studentsByCourse, setStudentsByCourse] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const courseResponse = await api.get("/courses/my-courses");

      const courseList = Array.isArray(courseResponse.data)
        ? courseResponse.data
        : courseResponse.data.courses || [];

      setCourses(courseList);

      const results = await Promise.all(
        courseList.map(async (course) => {
          try {
            const response = await api.get(
              `/enrollments/course/${course._id}/students`
            );

            return {
              courseId: course._id,
              students: response.data.students || [],
            };
          } catch (err) {
            console.error(
              `Students fetch failed for ${course.title}:`,
              err
            );

            return {
              courseId: course._id,
              students: [],
            };
          }
        })
      );

      const groupedStudents = {};

      results.forEach((result) => {
        groupedStudents[result.courseId] = result.students;
      });

      setStudentsByCourse(groupedStudents);
    } catch (err) {
      console.error("Fetch Instructor Students Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load students."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const totalStudents = Object.values(studentsByCourse)
    .reduce((total, students) => total + students.length, 0);

  return (
    <div className="instructor-dashboard">
      <Sidebar role="instructor" />

      <main className="instructor-main">
        <Navbar />

        <div className="instructor-content">
          <div className="instructor-header">
            <div>
              <span className="dashboard-label">
                INSTRUCTOR PANEL
              </span>
              <h1>My Students</h1>
              <p>View students enrolled in your courses.</p>
            </div>

            <button
              className="create-course-btn"
              onClick={fetchStudents}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          <div className="instructor-stats-grid">
            <div className="instructor-stat-card">
              <div className="instructor-stat-icon purple">
                <Users size={23} />
              </div>

              <div>
                <p>Total Enrollments</p>
                <h2>{totalStudents}</h2>
                <span>Across your courses</span>
              </div>
            </div>

            <div className="instructor-stat-card">
              <div className="instructor-stat-icon blue">
                <BookOpen size={23} />
              </div>

              <div>
                <p>Total Courses</p>
                <h2>{courses.length}</h2>
                <span>Your published courses</span>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="instructor-message">
              Loading students...
            </div>
          ) : error ? (
            <div className="instructor-message instructor-error">
              {error}
            </div>
          ) : courses.length === 0 ? (
            <div className="instructor-empty">
              <BookOpen size={42} />
              <h3>No Courses Found</h3>
              <p>Create a course to start enrolling students.</p>
            </div>
          ) : (
            courses.map((course) => {
              const students =
                studentsByCourse[course._id] || [];

              return (
                <section
                  key={course._id}
                  className="instructor-courses-section"
                >
                  <div className="instructor-section-header">
                    <div>
                      <h2>{course.title}</h2>
                      <p>
                        {students.length} enrolled student(s)
                      </p>
                    </div>
                  </div>

                  {students.length === 0 ? (
                    <div className="instructor-message">
                      No students enrolled in this course yet.
                    </div>
                  ) : (
                    <div className="instructor-students-grid">
                      {students.map((student) => (
                        <div
                          className="instructor-student-card"
                          key={student.studentId}
                        >
                          <div className="instructor-student-avatar">
                            {student.name
                              ?.charAt(0)
                              .toUpperCase() || "S"}
                          </div>

                          <div className="instructor-student-info">
                            <h3>{student.name || "Student"}</h3>

                            <p>
                              <Mail size={14} />
                              {student.email || "Email not available"}
                            </p>

                            <span>Enrolled Student</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
};

export default InstructorStudents;
