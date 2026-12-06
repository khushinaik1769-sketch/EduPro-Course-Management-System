
const express = require("express");
const router = express.Router();

const {
  markAttendance,
  getMyAttendance,
  getCourseAttendance,
} = require("../controllers/attendanceController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Instructor: Mark attendance for enrolled students
router.post(
  "/",
  authMiddleware,
  roleMiddleware("instructor"),
  markAttendance
);

// Student: Get daily attendance and course-wise summary
router.get(
  "/my-attendance",
  authMiddleware,
  roleMiddleware("student"),
  getMyAttendance
);

// Instructor: Get attendance records for a particular course
router.get(
  "/course/:courseId",
  authMiddleware,
  roleMiddleware("instructor"),
  getCourseAttendance
);

module.exports = router;
