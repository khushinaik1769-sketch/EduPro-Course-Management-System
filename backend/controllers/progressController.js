
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const calculateProgress = require("../utils/calculateProgress");

// Get student's course progress
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId,
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "You are not enrolled in this course.",
      });
    }

    const progress = calculateProgress(
      course,
      enrollment.completedLessons
    );

    // Keep database progress updated
    enrollment.progress = progress;
    enrollment.status =
      progress === 100 ? "completed" : "in-progress";

    await enrollment.save();

    return res.status(200).json({
      success: true,
      message: "Course progress fetched successfully.",
      progress: enrollment.progress,
      status: enrollment.status,
      completedLessons: enrollment.completedLessons,
      totalLessons:
        course.lessons.length ||
        course.modules.reduce(
          (total, module) => total + module.lessons.length,
          0
        ),
    });

  } catch (error) {
    console.error("Get Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch course progress.",
      error: error.message,
    });
  }
};

// Update lesson completion status
const updateCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { lessonId, completed } = req.body;

    if (!lessonId || typeof completed !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Lesson ID and completed status are required.",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId,
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "You are not enrolled in this course.",
      });
    }

    // Collect all course lessons
    const allLessons = [
      ...(course.lessons || []),
      ...(course.modules || []).flatMap(
        (module) => module.lessons || []
      ),
    ];

    const lessonExists = allLessons.some(
      (lesson) => lesson._id.toString() === lessonId
    );

    if (!lessonExists) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found in this course.",
      });
    }

    const alreadyCompleted =
      enrollment.completedLessons.some(
        (id) => id.toString() === lessonId
      );

    if (completed && !alreadyCompleted) {
      enrollment.completedLessons.push(lessonId);
    }

    if (!completed && alreadyCompleted) {
      enrollment.completedLessons =
        enrollment.completedLessons.filter(
          (id) => id.toString() !== lessonId
        );
    }

    // Calculate updated progress
    enrollment.progress = calculateProgress(
      course,
      enrollment.completedLessons
    );

    enrollment.status =
      enrollment.progress === 100
        ? "completed"
        : "in-progress";

    await enrollment.save();

    return res.status(200).json({
      success: true,
      message: "Course progress updated successfully.",
      progress: enrollment.progress,
      status: enrollment.status,
      completedLessons: enrollment.completedLessons,
    });

  } catch (error) {
    console.error("Update Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update course progress.",
      error: error.message,
    });
  }
};

module.exports = {
  getCourseProgress,
  updateCourseProgress,
};
