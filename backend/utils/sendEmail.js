
const transporter = require("../config/emailConfig");

const sendEmail = async ({ to, subject, html, text, attachments = [] }) => {
  try {
    if (!to || !subject || (!html && !text)) {
      throw new Error("Email recipient, subject and content are required");
    }

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      text,
      html,
      ...(attachments.length > 0 ? { attachments } : {}),
    });

    console.log("Email sent successfully:", info.messageId);

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error("Email sending failed:", error.message);

    return {
      success: false,
      message: error.message,
    };
  }
};

module.exports = sendEmail;
