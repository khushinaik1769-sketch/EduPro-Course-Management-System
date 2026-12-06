
const express = require("express");
const router = express.Router();

const {
  getCourseProgress,
  updateCourseProgress,
} = require("../controllers/progressController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// GET - Get Course Progress
router.get(
  "/:courseId",
  authMiddleware,
  roleMiddleware("student"),
  getCourseProgress
);

// PUT - Update Course Progress
router.put(
  "/:courseId",
  authMiddleware,
  roleMiddleware("student"),
  updateCourseProgress
);

module.exports = router;
