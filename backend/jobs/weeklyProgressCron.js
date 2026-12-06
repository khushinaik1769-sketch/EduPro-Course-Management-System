
const cron = require("node-cron");
const Enrollment = require("../models/Enrollment");
const User = require("../models/User");

const {
  sendWeeklyProgressSummary,
} = require("../services/emailService");

const weeklyProgressCron = () => {
  // Every Monday at 9:00 AM (India time)
  cron.schedule(
    "0 9 * * 1",
    async () => {
      console.log("Weekly progress email job started...");

      try {
        // Get all active students
        const students = await User.find({
          role: "student",
          isActive: true,
        });

        for (const student of students) {
          try {
            // Get student's enrolled courses
            const enrollments = await Enrollment.find({
              student: student._id,
            }).populate("course", "title category");

            if (enrollments.length === 0) {
              continue;
            }

            // Send weekly progress email
            await sendWeeklyProgressSummary(
              student,
              enrollments
            );

          } catch (emailError) {
            console.error(
              `Failed to send email to ${student.email}:`,
              emailError.message
            );
          }
        }

        console.log("Weekly progress email job completed.");

      } catch (error) {
        console.error(
          "Weekly progress cron error:",
          error.message
        );
      }
    },
    {
      timezone: "Asia/Kolkata",
    }
  );

  console.log(
    "Weekly Progress Cron Job scheduled for Monday at 9:00 AM."
  );
};

module.exports = weeklyProgressCron;
