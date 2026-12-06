
const sgMail = require("../config/sendgrid");

const sendEmail = async ({ to, subject, html }) => {
  try {
    if (!process.env.SENDGRID_FROM_EMAIL) {
      throw new Error("SENDGRID_FROM_EMAIL is missing in .env");
    }

    if (!process.env.SENDGRID_API_KEY) {
      throw new Error("SENDGRID_API_KEY is missing in .env");
    }

    const message = {
      to,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject,
      html,
    };

    await sgMail.send(message);

    console.log(`Email sent successfully to: ${to}`);

    return true;

  } catch (error) {
    console.error(
      "Email sending failed:",
      error.response?.body || error.message
    );

    throw error;
  }
};

// Student enrollment confirmation email
const sendEnrollmentConfirmation = async (student, course) => {
  const html = `
    <h2>Hello ${student.name},</h2>

    <p>Your course enrollment was successful!</p>

    <h3>Course Details</h3>
    <p><strong>Course:</strong> ${course.title}</p>
    <p><strong>Category:</strong> ${course.category}</p>

    <p>You can now start learning through your EduPro dashboard.</p>

    <p>Thank you for choosing EduPro!</p>
  `;

  return sendEmail({
    to: student.email,
    subject: "EduPro - Course Enrollment Confirmation",
    html,
  });
};

// Student Demo Payment Confirmation Email
const sendPaymentSuccessEmail = async (student, course, amount) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; border: 1px solid #e5e7eb; border-radius: 12px;">

      <div style="text-align: center; background: #eef2ff; padding: 20px; border-radius: 10px;">
        <h1 style="color: #4f46e5;">EduPro</h1>
        <h2 style="color: #16a34a;">Payment Successful!</h2>
      </div>

      <h2>Hello ${student.name},</h2>

      <p>Your demo payment was successfully processed and your course enrollment is confirmed.</p>

      <h3>Payment Details</h3>

      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">Course</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>${course.title}</strong></td>
        </tr>
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">Amount</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>₹${amount}</strong></td>
        </tr>
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">Payment Status</td>
          <td style="padding: 10px; color: #16a34a;"><strong>Successful (Demo)</strong></td>
        </tr>
        <tr>
          <td style="padding: 10px;">Enrollment Status</td>
          <td style="padding: 10px; color: #16a34a;"><strong>Confirmed</strong></td>
        </tr>
      </table>

      <p>You can now access your course from your EduPro My Learning dashboard.</p>

      <div style="text-align: center; margin: 25px 0;">
        <a
          href="${process.env.CLIENT_URL || "http://localhost:5173"}/student/my-learning"
          style="background: #4f46e5; color: white; padding: 13px 25px; text-decoration: none; border-radius: 8px;"
        >
          Start Learning
        </a>
      </div>

      <p>Thank you for choosing EduPro!</p>
      <p><strong>Team EduPro</strong></p>

      <hr />

      <p style="font-size: 12px; color: #777;">
        This is a demo payment confirmation for project demonstration.
        No real money was charged.
      </p>
    </div>
  `;

  return sendEmail({
    to: student.email,
    subject: `Payment Successful - ${course.title} | EduPro`,
    html,
  });
};


// Instructor enrollment notification email
const sendInstructorNotification = async (
  instructor,
  student,
  course
) => {
  const html = `
    <h2>Hello ${instructor.name},</h2>

    <p>A new student has enrolled in your course.</p>

    <h3>Enrollment Details</h3>
    <p><strong>Student:</strong> ${student.name}</p>
    <p><strong>Student Email:</strong> ${student.email}</p>
    <p><strong>Course:</strong> ${course.title}</p>

    <p>Login to your EduPro instructor dashboard to view details.</p>
  `;

  return sendEmail({
    to: instructor.email,
    subject: "EduPro - New Student Enrollment",
    html,
  });
};

// Weekly student progress summary email
const sendWeeklyProgressSummary = async (student, enrollments) => {
  const courseDetails = enrollments
    .map((enrollment) => {
      const courseTitle = enrollment.course?.title || "Course";
      const progress = enrollment.progress || 0;

      return `
        <li>
          <strong>${courseTitle}</strong> - ${progress}% completed
        </li>
      `;
    })
    .join("");

  const html = `
    <h2>Hello ${student.name},</h2>

    <p>Here is your weekly learning progress summary.</p>

    <h3>Your Courses</h3>
    <ul>${courseDetails || "<li>No enrolled courses found.</li>"}</ul>

    <p>Keep learning and make progress every week!</p>
    <p>Team EduPro</p>
  `;

  return sendEmail({
    to: student.email,
    subject: "EduPro - Your Weekly Learning Progress",
    html,
  });
};

module.exports = {
  sendEmail,
  sendEnrollmentConfirmation,
  sendInstructorNotification,
  sendWeeklyProgressSummary,
  sendPaymentSuccessEmail,
};
