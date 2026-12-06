
const express = require("express");
const router = express.Router();

// Enrollment Controller
const {
  enrollCourse,
  getMyEnrollments,
  updateLessonProgress,
  getCourseStudents,
} = require("../controllers/enrollmentController");

// Middleware
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// ==========================================
// POST - Student: Enroll in a Course
// ==========================================
router.post(
  "/",
  authMiddleware,
  roleMiddleware("student"),
  enrollCourse
);

// ==========================================
// GET - Student: My Enrolled Courses
// ==========================================
router.get(
  "/my-enrollments",
  authMiddleware,
  roleMiddleware("student"),
  getMyEnrollments
);

// ==========================================
// PUT - Student: Update Lesson Progress
// ==========================================
router.put(
  "/:courseId/lessons/:lessonId/progress",
  authMiddleware,
  roleMiddleware("student"),
  updateLessonProgress
);

// ==========================================
// GET - Instructor: Get Enrolled Students
// ==========================================
router.get(
  "/course/:courseId/students",
  authMiddleware,
  roleMiddleware("instructor"),
  getCourseStudents
);

module.exports = router;
