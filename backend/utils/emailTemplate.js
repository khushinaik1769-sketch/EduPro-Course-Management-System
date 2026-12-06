const fs = require("fs");
const path = require("path");

const templateFiles = {
  welcomeEmail: "welcomeEmail.html",
  enrollmentEmail: "enrollmentEmail.html",
  attendanceEmail: "attendanceEmail.html",
  courseUpdateEmail: "courseUpdateEmail.html",
  newEnrollmentEmail: "newEnrollmentEmail.html",

  // Demo Payment Successful Email
  paymentSuccessEmail: "paymentSuccessEmail.html",
};

const renderEmailTemplate = (templateName, variables = {}) => {
  try {
    const fileName = templateFiles[templateName];

    if (!fileName) {
      throw new Error("Email template not found: " + templateName);
    }

    const templatePath = path.join(
      __dirname,
      "../templates",
      fileName
    );

    let html = fs.readFileSync(templatePath, "utf8");

    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = new RegExp(
        `{{\\s*${key}\\s*}}`,
        "g"
      );

      html = html.replace(
        placeholder,
        String(value ?? "")
      );
    });

    return html;
  } catch (error) {
    console.error("Email Template Error:", error.message);
    throw error;
  }
};

module.exports = renderEmailTemplate;