
const express = require("express");
const router = express.Router();

const {
  generateCertificate,
  getMyCertificates,
  downloadCertificate,
} = require("../controllers/certificateController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// All routes require student login
router.use(authMiddleware);
router.use(roleMiddleware("student"));

// Generate certificate for a completed course
router.post(
  "/generate/:courseId",
  generateCertificate
);

// Get logged-in student's certificates
router.get(
  "/my-certificates",
  getMyCertificates
);

// Download certificate PDF
router.get(
  "/:id/download",
  downloadCertificate
);

module.exports = router;
