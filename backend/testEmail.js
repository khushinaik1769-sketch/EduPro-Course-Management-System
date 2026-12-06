
require("dotenv").config();

const sendEmail = require("./utils/sendEmail");

const testEmail = async () => {
  const recipientEmail = process.argv[2];

  if (!recipientEmail) {
    console.log("Usage: node testEmail.js your-email@gmail.com");
    process.exit(1);
  }

  const result = await sendEmail({
    to: recipientEmail,
    subject: "EduPro - Test Email",
    text: "Congratulations! Your EduPro email notification system is working.",
    html: `
      <div style="font-family:Arial;padding:25px;">
        <h1 style="color:#2563eb;">EduPro Email Test</h1>
        <p>Hello!</p>
        <p>Your email notification system is working successfully.</p>
        <p><strong>EduPro Team</strong></p>
      </div>
    `,
  });

  if (result.success) {
    console.log("Test email sent successfully!");
  } else {
    console.log("Test email failed:", result.message);
    process.exitCode = 1;
  }

  process.exit();
};

testEmail();
