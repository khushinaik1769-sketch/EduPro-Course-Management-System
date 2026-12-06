const express = require("express");
const router = express.Router();

const quizController = require("../controllers/quizController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// ==========================================
// VALIDATE MIDDLEWARE
// ==========================================

if (typeof authMiddleware !== "function") {
  throw new Error("authMiddleware is not exported correctly.");
}

if (typeof roleMiddleware !== "function") {
  throw new Error("roleMiddleware is not exported correctly.");
}

// ==========================================
// VALIDATE CONTROLLER FUNCTIONS
// ==========================================

const requiredControllers = [
  "getPublishedQuizzes",
  "startQuizAttempt",
  "submitQuizAttempt",
  "getQuizAttemptResult",
  "getInstructorQuizzes",
  "createQuiz",
  "getQuizById",
  "updateQuiz",
  "publishQuiz",
  "deleteQuiz",
];

requiredControllers.forEach((name) => {
  if (typeof quizController[name] !== "function") {
    throw new Error(
      `Quiz controller function "${name}" is missing or not exported.`
    );
  }
});

// ==========================================
// STUDENT ROUTES
// ==========================================

router.get(
  "/published",
  authMiddleware,
  roleMiddleware("student"),
  quizController.getPublishedQuizzes
);

router.post(
  "/:id/start",
  authMiddleware,
  roleMiddleware("student"),
  quizController.startQuizAttempt
);

router.post(
  "/:id/submit",
  authMiddleware,
  roleMiddleware("student"),
  quizController.submitQuizAttempt
);

router.get(
  "/attempts/:attemptId/result",
  authMiddleware,
  roleMiddleware("student"),
  quizController.getQuizAttemptResult
);

// ==========================================
// INSTRUCTOR ROUTES
// ==========================================

router.get(
  "/my-quizzes",
  authMiddleware,
  roleMiddleware("instructor"),
  quizController.getInstructorQuizzes
);

router.post(
  "/",
  authMiddleware,
  roleMiddleware("instructor"),
  quizController.createQuiz
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("instructor"),
  quizController.updateQuiz
);

router.put(
  "/:id/publish",
  authMiddleware,
  roleMiddleware("instructor"),
  quizController.publishQuiz
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("instructor"),
  quizController.deleteQuiz
);

// ==========================================
// COMMON ROUTE
// ==========================================

router.get(
  "/:id",
  authMiddleware,
  quizController.getQuizById
);

// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;