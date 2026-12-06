
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../services/api";

function CourseProgress() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingLesson, setUpdatingLesson] = useState("");

  // Convert MongoDB ObjectId into string
  const getId = (item) => {
    if (!item) return "";
    return String(item._id || item);
  };

  // Fetch Course and Student Progress
  useEffect(() => {
    const fetchCourseProgress = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch course details
        const courseResponse = await api.get(`/courses/${id}`);

        const courseData =
          courseResponse.data.course || courseResponse.data;

        setCourse(courseData);

        // Direct lessons
        const directLessons = Array.isArray(courseData.lessons)
          ? courseData.lessons.map((lesson) => ({
              ...lesson,
              moduleTitle: lesson.moduleTitle || "General Lessons",
            }))
          : [];

        // Module lessons
        const moduleLessons = Array.isArray(courseData.modules)
          ? courseData.modules.flatMap((module) =>
              Array.isArray(module.lessons)
                ? module.lessons.map((lesson) => ({
                    ...lesson,
                    moduleTitle: module.title || "Course Module",
                  }))
                : []
            )
          : [];

        // Combine lessons
        const allLessons = [...directLessons, ...moduleLessons];

        // Remove duplicate lessons
        const uniqueLessons = allLessons.filter(
          (lesson, index, self) =>
            index ===
            self.findIndex((item) =>
              item._id && lesson._id
                ? getId(item._id) === getId(lesson._id)
                : item.title === lesson.title &&
                  item.moduleTitle === lesson.moduleTitle
            )
        );

        setLessons(uniqueLessons);

        // Fetch student's enrollments
        const enrollmentResponse = await api.get(
          "/enrollments/my-enrollments"
        );

        const enrollmentData =
          enrollmentResponse.data.enrollments ||
          enrollmentResponse.data;

        const enrollments = Array.isArray(enrollmentData)
          ? enrollmentData
          : [];

        // Find current course enrollment
        const currentEnrollment = enrollments.find((item) => {
          const enrolledCourseId = getId(item.course);
          return enrolledCourseId === String(id);
        });

        if (!currentEnrollment) {
          setError("You are not enrolled in this course.");
          return;
        }

        // Load completed lessons from MongoDB
        const savedLessons = Array.isArray(
          currentEnrollment.completedLessons
        )
          ? currentEnrollment.completedLessons.map(getId)
          : [];

        setCompletedLessons(savedLessons);
      } catch (err) {
        console.error("Course progress error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load course progress."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCourseProgress();
    }
  }, [id]);

  // Mark Lesson Complete / Incomplete
  const toggleLesson = async (lesson) => {
    const lessonId = getId(lesson._id);

    if (!lessonId) {
      setError("This lesson does not have a valid ID.");
      return;
    }

    const isCurrentlyCompleted =
      completedLessons.includes(lessonId);

    try {
      setUpdatingLesson(lessonId);
      setError("");

      const response = await api.put(
        `/enrollments/${id}/lessons/${lessonId}/progress`,
        {
          completed: !isCurrentlyCompleted,
        }
      );

      const updatedCompletedLessons =
        response.data.completedLessons;

      if (Array.isArray(updatedCompletedLessons)) {
        setCompletedLessons(updatedCompletedLessons.map(getId));
      } else {
        setCompletedLessons((previous) =>
          isCurrentlyCompleted
            ? previous.filter((item) => item !== lessonId)
            : [...previous, lessonId]
        );
      }
    } catch (err) {
      console.error("Update progress error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update lesson progress."
      );
    } finally {
      setUpdatingLesson("");
    }
  };

  // Calculate Progress
  const totalLessons = lessons.length;

  const completedCount = completedLessons.filter((completedId) =>
    lessons.some(
      (lesson) => getId(lesson._id) === completedId
    )
  ).length;

  const progress =
    totalLessons > 0
      ? Math.round((completedCount / totalLessons) * 100)
      : 0;

  // Loading
  if (loading) {
    return (
      <div className="course-progress-page min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold text-white">
          Loading course progress...
        </p>
      </div>
    );
  }

  // Error
  if (error && !course) {
    return (
      <div className="course-progress-page min-h-screen flex flex-col items-center justify-center gap-4 p-6">
        <p className="text-red-400">{error}</p>

        <Link to="/student/my-learning">
          Back to My Learning
        </Link>
      </div>
    );
  }

  // Course Not Found
  if (!course) {
    return (
      <div className="course-progress-page min-h-screen flex items-center justify-center">
        <p className="text-white">Course not found.</p>
      </div>
    );
  }

  return (
    <div className="course-progress-page min-h-screen bg-[#020d24] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <Link
              to="/student/my-learning"
              className="text-blue-400 text-sm font-medium hover:text-blue-300"
            >
              ← Back to My Learning
            </Link>

            <h1 className="text-2xl md:text-3xl font-bold text-white mt-3">
              Course Progress
            </h1>

            <p className="text-gray-300 mt-1">
              {course.title}
            </p>
          </div>

          <div className="bg-[#102b50] border border-blue-700 rounded-xl px-5 py-3">
            <p className="text-sm text-gray-300">
              Overall Completion
            </p>

            <p className="text-3xl font-bold text-blue-400">
              {progress}%
            </p>
          </div>
        </div>

        {/* API Error */}
        {error && (
          <div className="bg-red-950 border border-red-700 text-red-300 rounded-xl p-4 mb-5">
            {error}
          </div>
        )}

        {/* Progress Card */}
        <div className="bg-[#102b50] border border-blue-700 rounded-2xl p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-white">
              Your Learning Progress
            </h2>

            <span className="text-blue-300 font-bold text-lg">
              {progress}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-3 bg-[#334b70] rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <div className="bg-[#17365f] border border-blue-800 rounded-xl p-5">
              <p className="text-sm text-blue-100">
                Completed Lessons
              </p>

              <p className="text-3xl font-bold text-green-300 mt-2">
                {completedCount}
              </p>
            </div>

            <div className="bg-[#263052] border border-purple-800 rounded-xl p-5">
              <p className="text-sm text-purple-100">
                Total Lessons
              </p>

              <p className="text-3xl font-bold text-purple-300 mt-2">
                {totalLessons}
              </p>
            </div>
          </div>
        </div>

        {/* Lessons Section */}
        <div className="bg-[#102b50] border border-blue-700 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-5">
            Your Course Lessons
          </h2>

          {lessons.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-200 font-medium">
                No lessons available yet.
              </p>

              <p className="text-sm text-gray-400 mt-2">
                Lessons will appear here once the instructor adds them.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {lessons.map((lesson, index) => {
                const lessonId = getId(lesson._id);

                const isCompleted =
                  completedLessons.includes(lessonId);

                const isUpdating =
                  updatingLesson === lessonId;

                return (
                  <div
                    key={lessonId || index}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-blue-700 rounded-xl p-4 hover:bg-[#17365f] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Lesson Status */}
                      <div
                        className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center font-bold text-lg ${
                          isCompleted
                            ? "bg-green-900 text-green-300"
                            : "bg-blue-900 text-blue-200"
                        }`}
                      >
                        {isCompleted ? "✓" : index + 1}
                      </div>

                      {/* Lesson Details */}
                      <div className="min-w-0">
                        <p className="font-bold text-white">
                          {lesson.title || `Lesson ${index + 1}`}
                        </p>

                        <p className="text-sm text-blue-200">
                          {lesson.moduleTitle}
                        </p>

                        {lesson.description && (
                          <p className="text-sm text-gray-300 mt-1">
                            {lesson.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Complete Button */}
                    <button
                      onClick={() => toggleLesson(lesson)}
                      disabled={isUpdating || !lessonId}
                      className={`shrink-0 px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed ${
                        isCompleted
                          ? "bg-green-700 text-white hover:bg-green-600"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      {isUpdating
                        ? "Saving..."
                        : isCompleted
                        ? "Mark Incomplete"
                        : "Mark Complete"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Completion Message */}
        {totalLessons > 0 && progress === 100 && (
          <div className="bg-green-950 border border-green-700 rounded-xl p-6 mt-6 text-center">
            <h3 className="text-xl font-bold text-green-300">
              Congratulations!
            </h3>

            <p className="text-green-200 mt-2">
              You have completed all lessons in this course.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default CourseProgress;
