
const express = require("express");
const router = express.Router();

const {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
} = require("../controllers/notificationController");

// Import authentication middleware
const authMiddleware = require("../middleware/authMiddleware");

// All notification routes require login
router.use(authMiddleware);

// Get all notifications
router.get("/", getMyNotifications);

// Mark all notifications as read
router.patch("/mark-all-read", markAllAsRead);

// Clear all notifications
router.delete("/clear-all", clearAllNotifications);

// Mark one notification as read
router.patch("/:id/read", markAsRead);

// Delete one notification
router.delete("/:id", deleteNotification);

module.exports = router;
