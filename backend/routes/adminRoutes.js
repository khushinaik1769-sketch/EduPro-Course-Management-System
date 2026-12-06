
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  updateUserStatus,
  getDashboardStats,
} = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// All Admin Routes Require Authentication
router.use(authMiddleware);

// Only Admin Can Access These Routes
router.use(roleMiddleware("admin"));

// GET Dashboard Statistics
router.get("/dashboard-stats", getDashboardStats);

// GET All Users
router.get("/users", getAllUsers);

// PATCH Activate / Deactivate User
router.patch("/users/:id/status", updateUserStatus);

module.exports = router;
