
const express = require("express");
const router = express.Router();

const {
  createCourse,
  getAllCourses,
  getCourseById,
  getMyCourses,
  updateCourse,
  updateLessonContent,
  deleteCourse,
} = require("../controllers/courseController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const uploadMiddleware = require("../middleware/uploadMiddleware");

// 1. GET - All Courses
router.get("/", getAllCourses);

// 2. GET - Instructor's Courses
router.get(
  "/my-courses",
  authMiddleware,
  roleMiddleware("instructor"),
  getMyCourses
);

// 3. POST - Create Course
router.post(
  "/",
  authMiddleware,
  roleMiddleware("instructor"),
  uploadMiddleware.single("thumbnail"),
  createCourse
);

// 4. GET - Single Course
router.get("/:id", getCourseById);

// 5. PUT - Update Course
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("instructor"),
  uploadMiddleware.single("thumbnail"),
  updateCourse
);

// 6. PUT - Add or Update Lesson Video, Notes and Resources
router.put(
  "/:id/lessons/:lessonId/content",
  authMiddleware,
  roleMiddleware("instructor"),
  updateLessonContent
);

// 7. DELETE - Delete Course
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("instructor"),
  deleteCourse
);

module.exports = router;
