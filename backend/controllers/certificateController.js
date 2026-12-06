
const mongoose = require("mongoose");
const PDFDocument = require("pdfkit");

const Certificate = require("../models/Certificate");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const Quiz = require("../models/Quiz");
const QuizAttempt = require("../models/QuizAttempt");

// IMPORTANT: sendEmail.js exports the function directly
const sendEmail = require("../utils/sendEmail");

// ==========================================
// HELPER: SEND CERTIFICATE EMAIL
// ==========================================

const sendCertificateEmail = async (student, certificate) => {
  try {
    if (!student?.email) {
      console.log("Certificate Email Skipped: Student email not found");
      return { success: false };
    }

    const clientUrl =
      process.env.CLIENT_URL || "http://localhost:5173";

    const html = `
      <div style="font-family: Arial, sans-serif; padding: 25px; color: #333;">
        <h2 style="color: #173B65;">
          Congratulations, ${student.name}!
        </h2>

        <p>You have successfully completed your course on EduPro.</p>

        <h3 style="color: #C49A45;">Your Certificate Details</h3>

        <p><strong>Student Name:</strong> ${certificate.studentName}</p>
        <p><strong>Course Name:</strong> ${certificate.courseName}</p>
        <p><strong>Instructor:</strong> ${certificate.instructorName}</p>
        <p><strong>Certificate ID:</strong> ${certificate.certificateId}</p>
        <p>
          <strong>Completion Date:</strong>
          ${new Date(certificate.completionDate).toLocaleDateString("en-IN")}
        </p>

        <p>
          Your certificate is available in your EduPro account.
          Please log in to download it.
        </p>

        <a href="${clientUrl}/login"
          style="display:inline-block;padding:12px 22px;background:#173B65;color:white;text-decoration:none;border-radius:5px;">
          Login to EduPro
        </a>

        <p style="margin-top:25px;">
          Thank you for learning with EduPro!
        </p>

        <p>Regards,<br/><strong>EduPro Team</strong></p>
      </div>
    `;

    const result = await sendEmail({
      to: student.email,
      subject: `Congratulations! Your ${certificate.courseName} Certificate is Ready`,
      html,
      text: `Congratulations ${student.name}! You have completed ${certificate.courseName}. Certificate ID: ${certificate.certificateId}. Login to EduPro: ${clientUrl}/login`,
    });

    if (result?.success) {
      console.log("Certificate Email Sent:", student.email);
    } else {
      console.error("Certificate Email Failed:", result?.message);
    }

    return result;

  } catch (error) {
    console.error("Certificate Email Error:", error.message);
    return { success: false, message: error.message };
  }
};

// ==========================================
// HELPER: GET ALL COURSE LESSONS
// ==========================================

const getAllCourseLessons = (course) => {
  const directLessons = course.lessons || [];

  const moduleLessons = (course.modules || []).flatMap(
    (module) => module.lessons || []
  );

  return [...directLessons, ...moduleLessons];
};

// ==========================================
// HELPER: CHECK CERTIFICATE ELIGIBILITY
// ==========================================

const checkEligibility = async (studentId, courseId) => {
  const enrollment = await Enrollment.findOne({
    student: studentId,
    course: courseId,
  });

  if (!enrollment) {
    return {
      eligible: false,
      message: "You are not enrolled in this course.",
    };
  }

  const course = await Course.findById(courseId)
    .populate("instructor", "name");

  if (!course) {
    return {
      eligible: false,
      message: "Course not found.",
    };
  }

  const allLessons = getAllCourseLessons(course);

  if (allLessons.length === 0) {
    return {
      eligible: false,
      message: "This course does not contain any lessons.",
    };
  }

  const completedLessonIds = new Set(
    (enrollment.completedLessons || []).map((id) =>
      id.toString()
    )
  );

  const allLessonsCompleted = allLessons.every((lesson) =>
    completedLessonIds.has(lesson._id.toString())
  );

  if (
    !allLessonsCompleted ||
    enrollment.progress < 100 ||
    enrollment.status !== "completed"
  ) {
    return {
      eligible: false,
      message: "Complete all course lessons before generating your certificate.",
    };
  }

  // Find all published quizzes for this course
  const publishedQuizzes = await Quiz.find({
    course: courseId,
    status: "published",
  }).select("_id title");

  // Check that every published quiz has a passing submitted attempt
  if (publishedQuizzes.length > 0) {
    const attempts = await QuizAttempt.find({
      student: studentId,
      quiz: {
        $in: publishedQuizzes.map((quiz) => quiz._id),
      },
      status: { $in: ["submitted", "auto-submitted"] },
      result: "pass",
    }).select("quiz");

    const passedQuizIds = new Set(
      attempts.map((attempt) => attempt.quiz.toString())
    );

    const allQuizzesPassed = publishedQuizzes.every((quiz) =>
      passedQuizIds.has(quiz._id.toString())
    );

    if (!allQuizzesPassed) {
      return {
        eligible: false,
        message: "Pass all published quizzes to receive your certificate.",
      };
    }
  }

  return {
    eligible: true,
    course,
    enrollment,
  };
};

// ==========================================
// 1. GENERATE CERTIFICATE
// POST /api/certificates/generate/:courseId
// ==========================================

const generateCertificate = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // Check eligibility
    const eligibility = await checkEligibility(
      studentId,
      courseId
    );

    if (!eligibility.eligible) {
      return res.status(403).json({
        success: false,
        message: eligibility.message,
      });
    }

    // Prevent duplicate certificate generation
    const existingCertificate = await Certificate.findOne({
      student: studentId,
      course: courseId,
    });

    if (existingCertificate) {
      return res.status(200).json({
        success: true,
        message: "Certificate already generated.",
        certificate: existingCertificate,
      });
    }

    // Find student
    const student = await mongoose.model("User").findById(
      studentId
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    const course = eligibility.course;

    const instructorName =
      course.instructor?.name || "EduPro Instructor";

    // Generate unique certificate ID
    const certificateId =
      "EDUPRO-" +
      Date.now().toString(36).toUpperCase() +
      "-" +
      Math.random().toString(36).substring(2, 8).toUpperCase();

    // Create certificate
    const certificate = await Certificate.create({
      certificateId,
      student: studentId,
      course: courseId,
      instructor: course.instructor?._id,
      studentName: student.name,
      courseName: course.title,
      instructorName,
      completionDate: new Date(),
    });

    // Send certificate email
    const emailResult = await sendCertificateEmail(
      student,
      certificate
    );

    console.log("Certificate Generated:", certificateId);
    console.log("Certificate Email Result:", emailResult);

    return res.status(201).json({
      success: true,
      message: "Certificate generated successfully.",
      emailSent: emailResult?.success || false,
      certificate,
    });

  } catch (error) {
    // Handle duplicate-key race condition
    if (error.code === 11000) {
      const certificate = await Certificate.findOne({
        student: req.user._id,
        course: req.params.courseId,
      });

      if (certificate) {
        return res.status(200).json({
          success: true,
          message: "Certificate already generated.",
          certificate,
        });
      }
    }

    console.error("Generate Certificate Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to generate certificate.",
    });
  }
};

// ==========================================
// 2. GET MY CERTIFICATES
// GET /api/certificates/my-certificates
// ==========================================

const getMyCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({
      student: req.user._id,
    })
      .populate("course", "title thumbnail")
      .sort({ completionDate: -1 });

    return res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });

  } catch (error) {
    console.error("Get Certificates Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// 3. DOWNLOAD CERTIFICATE PDF
// GET /api/certificates/:id/download
// ==========================================

const downloadCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found.",
      });
    }

    res.setHeader(
      "Content-Type",
      "application/pdf"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${certificate.certificateId}.pdf"`
    );

    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margin: 45,
    });

    doc.pipe(res);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    // Outer border
    doc
      .lineWidth(5)
      .strokeColor("#173B65")
      .rect(20, 20, pageWidth - 40, pageHeight - 40)
      .stroke();

    doc
      .lineWidth(1.5)
      .strokeColor("#C49A45")
      .rect(30, 30, pageWidth - 60, pageHeight - 60)
      .stroke();

    // Organization
    doc
      .fillColor("#173B65")
      .font("Helvetica-Bold")
      .fontSize(28)
      .text("EduPro", 0, 65, {
        align: "center",
      });

    doc
      .font("Helvetica")
      .fontSize(11)
      .fillColor("#555555")
      .text("LEARN. GROW. SUCCEED.", {
        align: "center",
        characterSpacing: 2,
      });

    doc
      .moveDown(1.5)
      .font("Helvetica-Bold")
      .fontSize(34)
      .fillColor("#C49A45")
      .text("CERTIFICATE", {
        align: "center",
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(17)
      .fillColor("#173B65")
      .text("OF COMPLETION", {
        align: "center",
      });

    doc
      .moveDown(1.2)
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#555555")
      .text("This certificate is proudly presented to", {
        align: "center",
      });

    doc
      .moveDown(0.6)
      .font("Helvetica-Bold")
      .fontSize(30)
      .fillColor("#173B65")
      .text(certificate.studentName, {
        align: "center",
      });

    doc
      .moveDown(0.7)
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#555555")
      .text("for successfully completing the course", {
        align: "center",
      });

    doc
      .moveDown(0.5)
      .font("Helvetica-Bold")
      .fontSize(22)
      .fillColor("#173B65")
      .text(certificate.courseName, {
        align: "center",
      });

    doc
      .moveDown(0.7)
      .font("Helvetica")
      .fontSize(12)
      .fillColor("#555555")
      .text(
        `Instructor: ${certificate.instructorName}`,
        { align: "center" }
      );

    doc
      .moveDown(0.5)
      .text(
        `Completion Date: ${new Date(
          certificate.completionDate
        ).toLocaleDateString("en-IN")}`,
        { align: "center" }
      );

    // Signature area
    const bottomY = pageHeight - 115;

    doc
      .moveTo(100, bottomY)
      .lineTo(300, bottomY)
      .strokeColor("#173B65")
      .stroke();

    doc
      .font("Helvetica-Bold")
      .fontSize(11)
      .fillColor("#173B65")
      .text("Authorized Signature", 100, bottomY + 8, {
        width: 200,
        align: "center",
      });

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#555555")
      .text("EduPro Academic Team", 100, bottomY + 25, {
        width: 200,
        align: "center",
      });

    // Certificate ID
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#173B65")
      .text(
        `Certificate ID: ${certificate.certificateId}`,
        0,
        bottomY + 10,
        { align: "center" }
      );

    doc.end();

  } catch (error) {
    console.error("Download Certificate Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable to download certificate.",
      });
    }

    res.end();
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  generateCertificate,
  getMyCertificates,
  downloadCertificate,
};
