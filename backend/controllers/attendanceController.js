
const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const User = require("../models/User");
const createNotification = require("../utils/createNotification");
const sendEmail = require("../utils/sendEmail");

const normalizeDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate()
    )
  );
};

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });

const formatAttendanceDate = (date) =>
  date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

// 1. INSTRUCTOR: MARK ATTENDANCE
exports.markAttendance = async (req, res) => {
  try {
    const { courseId, date, attendance } = req.body;

    if (
      !courseId ||
      !mongoose.isValidObjectId(courseId) ||
      !date ||
      !Array.isArray(attendance)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid course, date and attendance records are required.",
      });
    }

    const attendanceDate = normalizeDate(date);

    if (!attendanceDate) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance date.",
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
        message: "Not authorized to mark attendance.",
      });
    }

    // Fetch enrolled students with email details
    const enrollments = await Enrollment.find({
      course: courseId,
    }).populate("student", "name email");

    const enrolledStudents = new Map();

    enrollments.forEach((item) => {
      if (item.student) {
        enrolledStudents.set(
          item.student._id.toString(),
          item.student
        );
      }
    });

    const enrolledIds = new Set(enrolledStudents.keys());

    const seen = new Set();
    const operations = [];
    const notificationJobs = [];
    const emailJobs = [];

    const formattedDate = formatAttendanceDate(attendanceDate);

    const clientUrl =
      process.env.CLIENT_URL || "http://localhost:5173";

    const instructor = await User.findById(req.user.id)
      .select("name");

    for (const record of attendance) {
      const { studentId, status } = record;

      if (
        !studentId ||
        !mongoose.isValidObjectId(studentId) ||
        !["Present", "Absent"].includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Each record needs a valid studentId and status.",
        });
      }

      const id = studentId.toString();

      if (!enrolledIds.has(id)) {
        return res.status(400).json({
          success: false,
          message: "Student is not enrolled in this course.",
        });
      }

      if (seen.has(id)) {
        return res.status(400).json({
          success: false,
          message: "Duplicate student found.",
        });
      }

      seen.add(id);

      const previous = await Attendance.findOne({
        student: studentId,
        course: courseId,
        date: attendanceDate,
      }).select("status");

      // Notify only for new attendance or changed status
      if (!previous || previous.status !== status) {
        const student = enrolledStudents.get(id);

        // In-app notification
        notificationJobs.push(
          createNotification({
            recipient: studentId,
            sender: req.user.id,
            course: courseId,
            title: `Attendance Marked: ${status}`,
            message: `Your attendance for ${course.title} on ${formattedDate} has been marked ${status}.`,
            type: "attendance",
          })
        );

        // Email notification
        if (student?.email) {
          const studentName = student.name || "Student";
          const instructorName =
            instructor?.name || "EduPro Instructor";

          const statusColor =
            status === "Present" ? "#15803d" : "#dc2626";

          const html = `
            <!DOCTYPE html>
            <html>
              <body style="margin:0; padding:25px; background:#f4f6f9; font-family:Arial,sans-serif;">
                <div style="max-width:600px; margin:auto; background:#ffffff; padding:30px; border-radius:10px;">

                  <h2 style="color:#1e3a8a;">
                    EduPro Attendance Update
                  </h2>

                  <p>Hello ${escapeHtml(studentName)},</p>

                  <p>Your attendance has been updated by your instructor.</p>

                  <div style="background:#f8fafc; padding:20px; border-radius:8px; margin:20px 0;">

                    <p>
                      <strong>Course:</strong>
                      ${escapeHtml(course.title)}
                    </p>

                    <p>
                      <strong>Date:</strong>
                      ${escapeHtml(formattedDate)}
                    </p>

                    <p>
                      <strong>Instructor:</strong>
                      ${escapeHtml(instructorName)}
                    </p>

                    <p>
                      <strong>Attendance Status:</strong>
                      <span style="color:${statusColor}; font-weight:bold;">
                        ${escapeHtml(status)}
                      </span>
                    </p>

                  </div>

                  <p>Please check your student dashboard for your attendance details.</p>

                  <a href="${escapeHtml(clientUrl)}/student/attendance"
                    style="display:inline-block; background:#2563eb; color:#ffffff; padding:12px 22px; text-decoration:none; border-radius:6px;">
                    View Attendance
                  </a>

                  <p style="margin-top:25px;">
                    Regards,<br/>
                    <strong>EduPro Team</strong>
                  </p>

                </div>
              </body>
            </html>
          `;

          emailJobs.push(
            sendEmail({
              to: student.email,
              subject: `Attendance Update - ${course.title}`,
              html,
              text: `Hello ${studentName}, your attendance for ${course.title} on ${formattedDate} has been marked ${status}.`,
            })
          );
        }
      }

      operations.push({
        updateOne: {
          filter: {
            student: studentId,
            course: courseId,
            date: attendanceDate,
          },
          update: {
            $set: {
              instructor: req.user.id,
              status,
              markedAt: new Date(),
            },
          },
          upsert: true,
        },
      });
    }

    if (operations.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No attendance records provided.",
      });
    }

    // Save attendance first
    await Attendance.bulkWrite(operations);

    // In-app notifications
    const notificationResults = await Promise.allSettled(
      notificationJobs
    );

    const successfulNotifications =
      notificationResults.filter(
        (result) => result.status === "fulfilled"
      ).length;

    const failedNotifications =
      notificationResults.filter(
        (result) => result.status === "rejected"
      );

    if (failedNotifications.length) {
      console.error(
        "Some attendance notifications failed:",
        failedNotifications.map(
          (item) => item.reason?.message
        )
      );
    }

    // Email notifications
    const emailResults = await Promise.allSettled(emailJobs);

    const successfulEmails = emailResults.filter(
      (result) =>
        result.status === "fulfilled" &&
        result.value?.success
    ).length;

    const failedEmails = emailResults.filter(
      (result) =>
        result.status === "rejected" ||
        !result.value?.success
    );

    if (failedEmails.length) {
      console.error(
        "Some attendance emails failed:",
        failedEmails.length
      );
    }

    console.log(
      `Attendance emails: ${successfulEmails}/${emailJobs.length}`
    );

    return res.status(200).json({
      success: true,
      message: "Attendance saved successfully.",
      totalStudents: operations.length,
      notificationsCreated: successfulNotifications,
      emailsSent: successfulEmails,
    });
  } catch (error) {
    console.error("Mark Attendance Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark attendance.",
      error: error.message,
    });
  }
};

// 2. STUDENT: GET MY ATTENDANCE
exports.getMyAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({
      student: req.user.id,
    })
      .populate("course", "title category")
      .populate("instructor", "name email")
      .sort({ date: -1 });

    const totalClasses = records.length;

    const presentClasses = records.filter(
      (item) => item.status === "Present"
    ).length;

    const absentClasses = records.filter(
      (item) => item.status === "Absent"
    ).length;

    const overallPercentage = totalClasses
      ? Math.round((presentClasses / totalClasses) * 100)
      : 0;

    const courseSummary = {};

    records.forEach((record) => {
      if (!record.course) return;

      const id = record.course._id.toString();

      if (!courseSummary[id]) {
        courseSummary[id] = {
          courseId: id,
          courseName: record.course.title,
          totalClasses: 0,
          presentClasses: 0,
          absentClasses: 0,
          percentage: 0,
        };
      }

      courseSummary[id].totalClasses++;

      if (record.status === "Present") {
        courseSummary[id].presentClasses++;
      } else {
        courseSummary[id].absentClasses++;
      }
    });

    Object.values(courseSummary).forEach((item) => {
      item.percentage = item.totalClasses
        ? Math.round(
            (item.presentClasses / item.totalClasses) * 100
          )
        : 0;
    });

    return res.status(200).json({
      success: true,
      summary: {
        totalClasses,
        presentClasses,
        absentClasses,
        overallPercentage,
      },
      courseSummary: Object.values(courseSummary),
      records,
    });
  } catch (error) {
    console.error("Get Student Attendance Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch attendance.",
      error: error.message,
    });
  }
};

// 3. INSTRUCTOR: GET COURSE ATTENDANCE
exports.getCourseAttendance = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.isValidObjectId(courseId)) {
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
        message: "Not authorized to view this attendance.",
      });
    }

    const records = await Attendance.find({
      course: courseId,
    })
      .populate("student", "name email")
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      records,
    });
  } catch (error) {
    console.error("Get Course Attendance Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch course attendance.",
      error: error.message,
    });
  }
};
