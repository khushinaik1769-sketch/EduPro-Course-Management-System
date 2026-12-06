
const mongoose = require("mongoose");

const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Attendance = require("../models/Attendance");

const createNotification = require("../utils/createNotification");
const sendEmail = require("../utils/sendEmail");
const renderEmailTemplate = require("../utils/emailTemplate");

// ==========================================
// 1. STUDENT: ENROLL IN COURSE
// ==========================================
exports.enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const studentId = req.user.id;

    if (!courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Valid course ID is required.",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    if (course.instructor.toString() === studentId) {
      return res.status(400).json({
        success: false,
        message: "Instructor cannot enroll in own course.",
      });
    }

    const existingEnrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: "You are already enrolled in this course.",
      });
    }

    // Create Enrollment
    const enrollment = await Enrollment.create({
      student: studentId,
      course: courseId,
      progress: 0,
      completedLessons: [],
      status: "in-progress",
    });

    // Update course enrollment count
    course.enrolledStudents =
      (course.enrolledStudents || 0) + 1;

    await course.save();

    // Fetch student and instructor details
    const student = await User.findById(studentId).select("name email");

    const instructor = await User.findById(
      course.instructor
    ).select("name email");

    // ==========================================
    // STUDENT: IN-APP NOTIFICATION
    // ==========================================
    try {
      await createNotification({
        recipient: studentId,
        sender: course.instructor,
        course: course._id,
        title: "Course Enrollment Successful!",
        message: `You have successfully enrolled in ${course.title}. Start learning today!`,
        type: "enrollment",
      });

      console.log("Student Enrollment Notification Created");
    } catch (error) {
      console.error("Student Notification Error:", error.message);
    }

    // ==========================================
    // INSTRUCTOR: IN-APP NOTIFICATION
    // ==========================================
    try {
      await createNotification({
        recipient: course.instructor,
        sender: studentId,
        course: course._id,
        title: "New Student Enrolled!",
        message: `${student?.name || "A student"} has enrolled in your course: ${course.title}.`,
        type: "enrollment",
      });

      console.log("Instructor Enrollment Notification Created");
    } catch (error) {
      console.error("Instructor Notification Error:", error.message);
    }

    // ==========================================
    // STUDENT: ENROLLMENT CONFIRMATION EMAIL
    // ==========================================
    if (student?.email) {
      try {
        const studentEmailHtml = renderEmailTemplate(
          "enrollmentEmail",
          {
            name: student.name,
            courseTitle: course.title,
            instructorName: instructor?.name || "EduPro Instructor",
            duration: course.duration || "Not specified",
            courseUrl: `${process.env.CLIENT_URL || "http://localhost:5173"}/student/my-learning`,
          }
        );

        const studentEmailResult = await sendEmail({
          to: student.email,
          subject: `Enrollment Successful - ${course.title}`,
          html: studentEmailHtml,
          text: `Hello ${student.name}, you have successfully enrolled in ${course.title}.`,
        });

        if (studentEmailResult.success) {
          console.log("Student Enrollment Email Sent");
        } else {
          console.error(
            "Student Enrollment Email Failed:",
            studentEmailResult.message
          );
        }
      } catch (error) {
        console.error("Student Enrollment Email Error:", error.message);
      }
    }

    // ==========================================
    // INSTRUCTOR: NEW ENROLLMENT EMAIL
    // ==========================================
    if (instructor?.email) {
      try {
        const instructorEmailHtml = renderEmailTemplate(
          "newEnrollmentEmail",
          {
            instructorName: instructor.name,
            studentName: student?.name || "New Student",
            studentEmail: student?.email || "Not available",
            courseTitle: course.title,
            dashboardUrl: `${process.env.CLIENT_URL || "http://localhost:5173"}/instructor/students`,
          }
        );

        const instructorEmailResult = await sendEmail({
          to: instructor.email,
          subject: `New Student Enrolled - ${course.title}`,
          html: instructorEmailHtml,
          text: `${student?.name || "A student"} has enrolled in your course ${course.title}.`,
        });

        if (instructorEmailResult.success) {
          console.log("Instructor Enrollment Email Sent");
        } else {
          console.error(
            "Instructor Enrollment Email Failed:",
            instructorEmailResult.message
          );
        }
      } catch (error) {
        console.error("Instructor Enrollment Email Error:", error.message);
      }
    }

    // Get populated enrollment
    const populatedEnrollment = await Enrollment.findById(
      enrollment._id
    ).populate("course");

    return res.status(201).json({
      success: true,
      message: "Successfully enrolled in course.",
      enrollment: populatedEnrollment,
    });

  } catch (error) {
    console.error("Enroll Course Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to enroll in course.",
    });
  }
};

// ==========================================
// 2. STUDENT: GET MY ENROLLMENTS
// ==========================================
exports.getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({
      student: req.user.id,
    })
      .populate({
        path: "course",
        populate: {
          path: "instructor",
          select: "name email",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalEnrollments: enrollments.length,
      enrollments,
    });
  } catch (error) {
    console.error("Get My Enrollments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch enrollments.",
    });
  }
};

// ==========================================
// 3. STUDENT: UPDATE LESSON PROGRESS
// ==========================================
exports.updateLessonProgress = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const { completed } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(lessonId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid course or lesson ID.",
      });
    }

    if (typeof completed !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Completed must be true or false.",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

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

    const alreadyCompleted = enrollment.completedLessons.some(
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

    const totalLessons = allLessons.length;
    const completedCount = enrollment.completedLessons.length;

    enrollment.progress =
      totalLessons === 0
        ? 0
        : Math.round((completedCount / totalLessons) * 100);

    enrollment.status =
      enrollment.progress === 100
        ? "completed"
        : enrollment.progress > 0
        ? "in-progress"
        : "not-started";

    await enrollment.save();

    return res.status(200).json({
      success: true,
      message: "Lesson progress updated successfully.",
      progress: enrollment.progress,
      completedLessons: enrollment.completedLessons,
      status: enrollment.status,
    });
  } catch (error) {
    console.error("Update Lesson Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update lesson progress.",
    });
  }
};

// ==========================================
// 4. INSTRUCTOR: GET ENROLLED STUDENTS
// ==========================================
exports.getCourseStudents = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these students.",
      });
    }

    const enrollments = await Enrollment.find({
      course: courseId,
    }).populate("student", "name email");

    const students = enrollments
      .filter((item) => item.student)
      .map((item) => ({
        studentId: item.student._id,
        name: item.student.name,
        email: item.student.email,
      }));

    return res.status(200).json({
      success: true,
      totalStudents: students.length,
      students,
    });
  } catch (error) {
    console.error("Get Course Students Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch enrolled students.",
    });
  }
};
