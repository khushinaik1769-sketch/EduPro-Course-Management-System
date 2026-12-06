const Quiz = require("../models/Quiz");
const Course = require("../models/Course");
const QuizAttempt = require("../models/QuizAttempt");
const Enrollment = require("../models/Enrollment");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const isAdmin = (req) =>
  req.user?.role?.toLowerCase() === "admin";

const canManageCourse = (course, user) => {
  if (!course || !user) return false;

  return (
    course.instructor?.toString() === user._id?.toString() ||
    user.role?.toLowerCase() === "admin"
  );
};

const getTotalMarks = (questions = []) => {
  return questions.reduce(
    (total, question) => total + Number(question.marks || 0),
    0
  );
};

// Never send correctAnswer to students
const getSafeQuestions = (questions = []) => {
  return questions.map((question) => ({
    _id: question._id,
    questionText: question.questionText,
    options: question.options,
    marks: question.marks,
  }));
};

const isQuizAvailable = (quiz) => {
  const now = new Date();

  if (quiz.startDate && now < new Date(quiz.startDate)) {
    return false;
  }

  if (quiz.endDate && now > new Date(quiz.endDate)) {
    return false;
  }

  return true;
};

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character]));

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Not specified";

const sendEmailSafely = async (emailData) => {
  try {
    return await sendEmail(emailData);
  } catch (error) {
    console.error("Quiz email error:", error.message);
    return { success: false, message: error.message };
  }
};

// ==========================================
// 1. CREATE QUIZ
// ==========================================

const createQuiz = async (req, res) => {
  try {
    const {
      title,
      description,
      courseId,
      questions,
      duration,
      passingMarks,
      startDate,
      endDate,
    } = req.body;

    if (
      !title ||
      !courseId ||
      !Array.isArray(questions) ||
      questions.length === 0 ||
      !duration ||
      passingMarks === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required quiz details.",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    if (!canManageCourse(course, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to create a quiz for this course.",
      });
    }

    const totalMarks = getTotalMarks(questions);

    if (
      Number(passingMarks) < 0 ||
      Number(passingMarks) > totalMarks
    ) {
      return res.status(400).json({
        success: false,
        message: "Passing marks must be between 0 and total marks.",
      });
    }

    const quiz = await Quiz.create({
      title,
      description,
      course: courseId,
      instructor: course.instructor,
      questions,
      duration,
      passingMarks,
      startDate,
      endDate,
      status: "draft",
    });

    return res.status(201).json({
      success: true,
      message: "Quiz created successfully.",
      quiz,
    });
  } catch (error) {
    console.error("Create Quiz Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// 2. GET INSTRUCTOR QUIZZES
// ==========================================

const getInstructorQuizzes = async (req, res) => {
  try {
    const filter = isAdmin(req)
      ? {}
      : { instructor: req.user._id };

    const quizzes = await Quiz.find(filter)
      .populate("course", "title category")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes,
    });
  } catch (error) {
    console.error("Get Instructor Quizzes Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ==========================================
// 3. GET PUBLISHED QUIZZES (STUDENT)
// ==========================================

const getPublishedQuizzes = async (req, res) => {
  try {
    const now = new Date();

    const quizzes = await Quiz.find({
      status: "published",
      $and: [
        {
          $or: [
            { startDate: { $exists: false } },
            { startDate: null },
            { startDate: { $lte: now } },
          ],
        },
        {
          $or: [
            { endDate: { $exists: false } },
            { endDate: null },
            { endDate: { $gte: now } },
          ],
        },
      ],
    })
      .populate("course", "title category")
      .sort({ createdAt: -1 });

    const safeQuizzes = quizzes.map((quiz) => ({
      _id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      course: quiz.course,
      duration: quiz.duration,
      totalMarks: getTotalMarks(quiz.questions),
      passingMarks: quiz.passingMarks,
      questions: getSafeQuestions(quiz.questions),
      startDate: quiz.startDate,
      endDate: quiz.endDate,
    }));

    return res.status(200).json({
      success: true,
      count: safeQuizzes.length,
      quizzes: safeQuizzes,
    });
  } catch (error) {
    console.error("Get Published Quizzes Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// 4. GET SINGLE QUIZ
// ==========================================

const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate("course", "title category");

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found.",
      });
    }

    const userRole = req.user?.role?.toLowerCase();

    if (userRole === "instructor" || userRole === "admin") {
      if (
        !isAdmin(req) &&
        quiz.instructor.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot access this quiz.",
        });
      }

      return res.status(200).json({
        success: true,
        quiz,
      });
    }

    if (userRole !== "student" || quiz.status !== "published") {
      return res.status(403).json({
        success: false,
        message: "This quiz is not available.",
      });
    }

    if (!isQuizAvailable(quiz)) {
      return res.status(403).json({
        success: false,
        message: "This quiz is not available at this time.",
      });
    }

    return res.status(200).json({
      success: true,
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        course: quiz.course,
        duration: quiz.duration,
        totalMarks: getTotalMarks(quiz.questions),
        passingMarks: quiz.passingMarks,
        questions: getSafeQuestions(quiz.questions),
      },
    });
  } catch (error) {
    console.error("Get Quiz Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// 5. UPDATE QUIZ
// ==========================================

const updateQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found.",
      });
    }

    if (
      !isAdmin(req) &&
      quiz.instructor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this quiz.",
      });
    }

    if (quiz.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft quizzes can be updated.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "questions",
      "duration",
      "passingMarks",
      "startDate",
      "endDate",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        quiz[field] = req.body[field];
      }
    });

    const totalMarks = getTotalMarks(quiz.questions);

    if (
      Number(quiz.passingMarks) < 0 ||
      Number(quiz.passingMarks) > totalMarks
    ) {
      return res.status(400).json({
        success: false,
        message: "Passing marks must be between 0 and total marks.",
      });
    }

    await quiz.save();

    return res.status(200).json({
      success: true,
      message: "Quiz updated successfully.",
      quiz,
    });
  } catch (error) {
    console.error("Update Quiz Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
// ==========================================
// 6. PUBLISH QUIZ + SEND EMAIL NOTIFICATIONS
// ==========================================

const publishQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found.",
      });
    }

    if (
      !isAdmin(req) &&
      quiz.instructor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot publish this quiz.",
      });
    }

    if (quiz.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft quizzes can be published.",
      });
    }

    if (!quiz.questions || quiz.questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Add at least one question before publishing.",
      });
    }

    // Publish quiz
    quiz.status = "published";
    await quiz.save();

    // Find course and enrolled students
    const [course, enrollments] = await Promise.all([
      Course.findById(quiz.course).select("title"),
      Enrollment.find({ course: quiz.course }).populate(
        "student",
        "name email"
      ),
    ]);

    // Remove duplicate student emails
    const uniqueStudents = new Map();

    enrollments.forEach((enrollment) => {
      const student = enrollment.student;

      if (student?.email) {
        uniqueStudents.set(
          student.email.toLowerCase(),
          student
        );
      }
    });

    // Frontend URL
    const clientUrl = process.env.CLIENT_URL || "";
    const quizLink = clientUrl
      ? `${clientUrl.replace(/\/$/, "")}`
      : "";

    // Send email to enrolled students
    const emailJobs = [...uniqueStudents.values()].map(
      (student) =>
        sendEmailSafely({
          to: student.email,
          subject: `New Quiz Published: ${quiz.title}`,

          html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#1f2937">

              <h2 style="color:#1d4ed8">
                A New Quiz Is Available!
              </h2>

              <p>
                Hello ${escapeHtml(student.name || "Student")},
              </p>

              <p>
                A new quiz has been published for your course
                <strong>${escapeHtml(course?.title || "your course")}</strong>.
              </p>

              <h3>${escapeHtml(quiz.title)}</h3>

              <p>${escapeHtml(quiz.description || "")}</p>

              <p>
                <strong>Duration:</strong>
                ${escapeHtml(quiz.duration)} minutes
              </p>

              <p>
                <strong>Total Marks:</strong>
                ${getTotalMarks(quiz.questions)}
              </p>

              <p>
                <strong>Passing Marks:</strong>
                ${escapeHtml(quiz.passingMarks)}
              </p>

              <p>
                <strong>Available From:</strong>
                ${escapeHtml(formatDate(quiz.startDate))}
              </p>

              <p>
                <strong>Available Until:</strong>
                ${escapeHtml(formatDate(quiz.endDate))}
              </p>

              ${
                quizLink
                  ? `<p>
                      <a href="${escapeHtml(quizLink)}"
                        style="display:inline-block;padding:12px 18px;background:#1d4ed8;color:#fff;text-decoration:none;border-radius:6px">
                        Open EduPro
                      </a>
                    </p>`
                  : ""
              }

              <p>
                Best of luck!<br/>
                EduPro Team
              </p>

            </div>
          `,

          text: `A new quiz, ${quiz.title}, has been published.`,
        })
    );

    const emailResults = await Promise.allSettled(emailJobs);

    const emailsSent = emailResults.filter(
      (result) =>
        result.status === "fulfilled" &&
        result.value?.success
    ).length;

    console.log(
      `Quiz publication emails sent: ${emailsSent}/${uniqueStudents.size}`
    );

    return res.status(200).json({
      success: true,
      message: "Quiz published successfully.",
      emailsSent,
      quiz,
    });

  } catch (error) {
    console.error("Publish Quiz Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// 7. DELETE QUIZ
// ==========================================

const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found.",
      });
    }

    if (
      !isAdmin(req) &&
      quiz.instructor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this quiz.",
      });
    }

    if (quiz.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft quizzes can be deleted.",
      });
    }

    await quiz.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Quiz deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Quiz Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ==========================================
// 8. START QUIZ ATTEMPT (STUDENT)
// ==========================================

const startQuizAttempt = async (req, res) => {
  try {
    const quizId = req.params.id;
    const studentId = req.user._id;

    // Find quiz
    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found.",
      });
    }

    // Check published status
    if (quiz.status !== "published") {
      return res.status(403).json({
        success: false,
        message: "This quiz is not published.",
      });
    }

    // Check quiz availability
    const now = new Date();

    if (!isQuizAvailable(quiz)) {
      return res.status(403).json({
        success: false,
        message: "This quiz is not available now.",
      });
    }

    // Find existing attempt
    let attempt = await QuizAttempt.findOne({
      quiz: quiz._id,
      student: studentId,
    });

    // Do not allow restarting a submitted attempt
    if (attempt && attempt.status !== "in-progress") {
      return res.status(409).json({
        success: false,
        message: "You have already submitted this quiz.",
        attemptId: attempt._id,
        status: attempt.status,
      });
    }

    // Create attempt only if it does not exist
    if (!attempt) {
      try {
        attempt = await QuizAttempt.create({
          quiz: quiz._id,
          student: studentId,
          answers: [],
          totalMarks: getTotalMarks(quiz.questions),
          startedAt: now,
          status: "in-progress",
        });
      } catch (createError) {
        // Handle duplicate-key race condition
        if (createError.code === 11000) {
          attempt = await QuizAttempt.findOne({
            quiz: quiz._id,
            student: studentId,
          });

          if (!attempt) {
            throw createError;
          }

          if (attempt.status !== "in-progress") {
            return res.status(409).json({
              success: false,
              message: "You have already submitted this quiz.",
              attemptId: attempt._id,
              status: attempt.status,
            });
          }
        } else {
          throw createError;
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: "Quiz started successfully.",
      attempt: {
        _id: attempt._id,
        startedAt: attempt.startedAt,
        status: attempt.status,
      },
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        duration: quiz.duration,
        totalMarks: getTotalMarks(quiz.questions),
        passingMarks: quiz.passingMarks,
        questions: getSafeQuestions(quiz.questions),
      },
    });
  } catch (error) {
    console.error("Start Quiz Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to start quiz.",
    });
  }
};
// ==========================================
// 9. SUBMIT QUIZ ATTEMPT + SEND RESULT EMAIL
// ==========================================

const submitQuizAttempt = async (req, res) => {
  try {
    const { answers } = req.body;

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers must be an array.",
      });
    }

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found.",
      });
    }

    const attempt = await QuizAttempt.findOne({
      quiz: quiz._id,
      student: req.user._id,
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Quiz attempt not found. Start the quiz first.",
      });
    }

    if (attempt.status !== "in-progress") {
      return res.status(400).json({
        success: false,
        message: "This quiz has already been submitted.",
      });
    }

    let score = 0;
    const savedAnswers = [];
    const questionIds = new Set();

    for (const answer of answers) {
      if (!answer.questionId) {
        return res.status(400).json({
          success: false,
          message: "Question ID is required.",
        });
      }

      const question = quiz.questions.id(answer.questionId);

      if (!question) {
        return res.status(400).json({
          success: false,
          message: "Invalid question ID.",
        });
      }

      const questionId = answer.questionId.toString();

      if (questionIds.has(questionId)) {
        return res.status(400).json({
          success: false,
          message: "Duplicate question answer found.",
        });
      }

      questionIds.add(questionId);

      if (
        !Number.isInteger(answer.selectedAnswer) ||
        answer.selectedAnswer < 0 ||
        answer.selectedAnswer >= question.options.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid selected answer.",
        });
      }

      if (answer.selectedAnswer === question.correctAnswer) {
        score += question.marks;
      }

      savedAnswers.push({
        questionId: question._id,
        selectedAnswer: answer.selectedAnswer,
      });
    }

    const totalMarks = getTotalMarks(quiz.questions);

    const percentage =
      totalMarks > 0
        ? Number(((score / totalMarks) * 100).toFixed(2))
        : 0;

    const result =
      score >= quiz.passingMarks ? "pass" : "fail";

    const submittedAt = new Date();

    const elapsedSeconds = Math.max(
      0,
      Math.floor((submittedAt - attempt.startedAt) / 1000)
    );

    const allowedSeconds = quiz.duration * 60;

    const isAutoSubmitted = elapsedSeconds >= allowedSeconds;

    attempt.answers = savedAnswers;
    attempt.score = score;
    attempt.totalMarks = totalMarks;
    attempt.percentage = percentage;
    attempt.result = result;
    attempt.submittedAt = submittedAt;
    attempt.timeTaken = Math.min(elapsedSeconds, allowedSeconds);
    attempt.status = isAutoSubmitted
      ? "auto-submitted"
      : "submitted";

    await attempt.save();

    // Send result email to student
    const student = await User.findById(req.user._id).select(
      "name email"
    );

    let resultEmailSent = false;

    if (student?.email) {
      const emailResult = await sendEmailSafely({
        to: student.email,
        subject: `Your Quiz Result: ${quiz.title}`,

        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#1f2937">

            <h2 style="color:#1d4ed8">Quiz Result</h2>

            <p>
              Hello ${escapeHtml(student.name || "Student")},
            </p>

            <p>
              Your quiz submission was successful.
              Here are your results:
            </p>

            <h3>${escapeHtml(quiz.title)}</h3>

            <p>
              <strong>Score:</strong>
              ${score} / ${totalMarks}
            </p>

            <p>
              <strong>Percentage:</strong>
              ${percentage}%
            </p>

            <p>
              <strong>Passing Marks:</strong>
              ${escapeHtml(quiz.passingMarks)}
            </p>

            <p>
              <strong>Result:</strong>
              <span style="font-weight:bold;color:${result === "pass" ? "#15803d" : "#dc2626"}">
                ${result.toUpperCase()}
              </span>
            </p>

            <p>
              <strong>Time Taken:</strong>
              ${Math.floor(attempt.timeTaken / 60)} min
              ${attempt.timeTaken % 60} sec
            </p>

            <p>
              You can log in to EduPro to view your quiz result.
            </p>

            <p>
              Regards,<br/>
              EduPro Team
            </p>

          </div>
        `,

        text: `Your result for ${quiz.title}: ${score}/${totalMarks} (${percentage}%). Result: ${result.toUpperCase()}.`,
      });

      resultEmailSent = Boolean(emailResult?.success);
    }

    return res.status(200).json({
      success: true,
      message: "Quiz submitted successfully.",
      resultEmailSent,

      attempt: {
        _id: attempt._id,
        score,
        totalMarks,
        percentage,
        result,
        timeTaken: attempt.timeTaken,
        status: attempt.status,
      },
    });

  } catch (error) {
    console.error("Submit Quiz Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ==========================================
// 10. GET QUIZ ATTEMPT RESULT
// ==========================================

const getQuizAttemptResult = async (req, res) => {
  try {
    const attempt = await QuizAttempt.findOne({
      _id: req.params.attemptId,
      student: req.user._id,
    }).populate("quiz", "title passingMarks duration");

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Quiz attempt not found.",
      });
    }

    if (!attempt.quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz details not found.",
      });
    }

    if (attempt.status === "in-progress") {
      return res.status(400).json({
        success: false,
        message: "Please submit the quiz before viewing the result.",
      });
    }

    return res.status(200).json({
      success: true,
      result: {
        attemptId: attempt._id,
        quizTitle: attempt.quiz.title,
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        percentage: attempt.percentage,
        passingMarks: attempt.quiz.passingMarks,
        result: attempt.result,
        timeTaken: attempt.timeTaken,
        submittedAt: attempt.submittedAt,
        status: attempt.status,
      },
    });

  } catch (error) {
    console.error("Get Quiz Attempt Result Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// EXPORT ALL QUIZ CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
  createQuiz,
  getInstructorQuizzes,
  getPublishedQuizzes,
  getQuizById,
  updateQuiz,
  publishQuiz,
  deleteQuiz,
  startQuizAttempt,
  submitQuizAttempt,
  getQuizAttemptResult,
};