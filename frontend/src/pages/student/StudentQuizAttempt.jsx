
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { startQuiz, submitQuiz } from "../../services/quizService";
import "./StudentQuizAttempt.css";

const StudentQuizAttempt = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const submitStarted = useRef(false);

  // LOAD QUIZ
  useEffect(() => {
    const loadQuiz = async () => {
      try {
        setLoading(true);

        const response = await startQuiz(id);
        const data = response.data || response;

        setQuiz(data.quiz);
        setTimeLeft((data.quiz?.duration || 30) * 60);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to start quiz."
        );
      } finally {
        setLoading(false);
      }
    };

    loadQuiz();
  }, [id]);

  // SUBMIT QUIZ
  const handleSubmit = async (automatic = false) => {
    if (submitStarted.current || submitted) return;

    if (!automatic) {
      setShowConfirmModal(false);
    }

    submitStarted.current = true;
    setSubmitting(true);
    setError("");

    try {
      const formattedAnswers = Object.entries(answers).map(
        ([questionId, selectedAnswer]) => ({
          questionId,
          selectedAnswer,
        })
      );

      const response = await submitQuiz(id, formattedAnswers);
      const data = response.data || response;

      if (!data.result) {
        throw new Error("Quiz result was not returned by the server.");
      }

      setResult(data.result);
      setSubmitted(true);
    } catch (err) {
      submitStarted.current = false;

      setError(
        err.response?.data?.message ||
          err.message ||
          "Quiz submission failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // TIMER
  useEffect(() => {
    if (!quiz || submitted || submitting || loading) return;

    if (timeLeft <= 0) {
      if (!submitStarted.current) {
        handleSubmit(true);
      }
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [quiz, timeLeft, submitted, submitting, loading]);

  // SELECT ANSWER
  const handleAnswerChange = (questionId, selectedAnswer) => {
    if (submitted || submitting) return;

    setAnswers((previous) => ({
      ...previous,
      [questionId]: selectedAnswer,
    }));
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const totalQuestions = quiz?.questions?.length || 0;
  const answeredCount = Object.keys(answers).length;

  const progress =
    totalQuestions > 0
      ? (answeredCount / totalQuestions) * 100
      : 0;

  if (loading) {
    return (
      <div className="quiz-attempt-message">
        <div className="quiz-loader"></div>
        <h2>Starting Your Quiz...</h2>
      </div>
    );
  }

  if (error && !quiz) {
    return (
      <div className="quiz-attempt-message">
        <h2>Unable to Start Quiz</h2>
        <p>{error}</p>
        <button
          className="quiz-primary-btn"
          onClick={() => navigate("/student/quizzes")}
        >
          Back to Quizzes
        </button>
      </div>
    );
  }

  if (!quiz) return null;

  // RESULT SCREEN
  if (submitted && result) {
    return (
      <div className="quiz-attempt-page">
        <header className="quiz-attempt-header">
          <div className="quiz-header-content">
            <div>
              <span className="quiz-header-label">
                QUIZ COMPLETED
              </span>
              <h1>{quiz.title}</h1>
              <p>Your answers have been evaluated.</p>
            </div>

            <div className="quiz-timer">
              <span>✓</span>
              <strong>Submitted</strong>
            </div>
          </div>
        </header>

        <main className="quiz-attempt-content">
          <section className="quiz-result-card">
            <div
              className={`result-status ${
                result.result === "pass" ? "pass" : "fail"
              }`}
            >
              {result.result === "pass" ? "PASSED" : "FAILED"}
            </div>

            <h2>Your Quiz Result</h2>

            <div className="result-score">
              {result.score} / {result.totalMarks}
            </div>

            <p className="result-percentage">
              {result.percentage}% Score
            </p>

            <div className="result-stats">
              <div>
                <strong>{result.correctCount ?? 0}</strong>
                <span>Correct</span>
              </div>

              <div>
                <strong>{result.wrongCount ?? 0}</strong>
                <span>Wrong</span>
              </div>

              <div>
                <strong>{result.totalQuestions ?? totalQuestions}</strong>
                <span>Total</span>
              </div>
            </div>

            <p className="result-passing">
              Passing Marks: {result.passingMarks}
            </p>
          </section>

          <div className="quiz-page-heading">
            <div>
              <h2>Answer Review</h2>
              <p>
                Green indicates the correct answer. Red indicates
                your incorrect answer.
              </p>
            </div>
          </div>

          <div className="quiz-questions-list">
            {result.review?.map((item, index) => (
              <div
                className={`quiz-question-card ${
                  item.isCorrect ? "correct-card" : "wrong-card"
                }`}
                key={item.questionId || index}
              >
                <div className="quiz-question-heading">
                  <span className="question-number">
                    Question {item.questionNumber || index + 1}
                  </span>

                  <span
                    className={`answer-status ${
                      item.isCorrect ? "correct" : "wrong"
                    }`}
                  >
                    {item.isCorrect ? "✓ Correct" : "✕ Wrong"}
                  </span>
                </div>

                <h3 className="quiz-question-text">
                  {item.questionText}
                </h3>

                <div className="quiz-options">
                  {item.options?.map((option, optionIndex) => {
                    const isCorrectOption =
                      optionIndex === item.correctAnswer;

                    const isSelectedOption =
                      optionIndex === item.selectedAnswer;

                    return (
                      <div
                        key={optionIndex}
                        className={`quiz-option review-option ${
                          isCorrectOption ? "review-correct" : ""
                        } ${
                          isSelectedOption && !isCorrectOption
                            ? "review-wrong"
                            : ""
                        }`}
                      >
                        <span className="option-letter">
                          {String.fromCharCode(65 + optionIndex)}
                        </span>

                        <span className="option-text">
                          {option}
                        </span>

                        {isCorrectOption && (
                          <strong className="review-label">
                            Correct Answer
                          </strong>
                        )}

                        {isSelectedOption && !isCorrectOption && (
                          <strong className="review-label">
                            Your Answer
                          </strong>
                        )}

                        {isSelectedOption && isCorrectOption && (
                          <strong className="review-label">
                            Your Answer
                          </strong>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="marks-earned">
                  Marks: {item.obtainedMarks ?? 0} / {item.marks}
                </p>
              </div>
            ))}

            {!result.review?.length && (
              <p className="quiz-submit-error">
                Answer review details were not returned by the server.
              </p>
            )}
          </div>

          <div className="quiz-submit-section">
            <button
              className="quiz-back-btn"
              onClick={() => navigate("/student/quizzes")}
            >
              ← Back to Quizzes
            </button>
          </div>
        </main>
      </div>
    );
  }

  // QUIZ ATTEMPT SCREEN
  return (
    <div className="quiz-attempt-page">
      <header className="quiz-attempt-header">
        <div className="quiz-header-content">
          <div className="quiz-heading-text">
            <span className="quiz-header-label">
              STUDENT ASSESSMENT
            </span>

            <h1>{quiz.title}</h1>
            <p>{quiz.description}</p>
          </div>

          <div
            className={`quiz-timer ${
              timeLeft <= 300 ? "warning" : ""
            }`}
          >
            <span className="timer-icon">⏱</span>

            <div>
              <span className="timer-label">
                Time Remaining
              </span>
              <strong>{formatTime(timeLeft)}</strong>
            </div>
          </div>
        </div>

        <div className="quiz-attempt-info">
          <div className="quiz-info-box">
            <span className="info-icon">📋</span>
            <div>
              <small>Total Questions</small>
              <strong>{totalQuestions}</strong>
            </div>
          </div>

          <div className="quiz-info-box">
            <span className="info-icon">🏆</span>
            <div>
              <small>Total Marks</small>
              <strong>{quiz.totalMarks}</strong>
            </div>
          </div>

          <div className="quiz-info-box">
            <span className="info-icon">🕒</span>
            <div>
              <small>Duration</small>
              <strong>{quiz.duration} Minutes</strong>
            </div>
          </div>
        </div>
      </header>

      <main className="quiz-attempt-content">
        <div className="quiz-page-heading">
          <div>
            <h2>Quiz Questions</h2>
            <p>Select one correct answer for each question.</p>
          </div>

          <span className="question-count-badge">
            {totalQuestions} Questions
          </span>
        </div>

        <div className="quiz-questions-list">
          {quiz.questions?.map((question, index) => (
            <div className="quiz-question-card" key={question._id}>
              <div className="quiz-question-heading">
                <span className="question-number">
                  Question {index + 1}
                </span>

                <span className="question-marks">
                  {question.marks} Marks
                </span>
              </div>

              <h3 className="quiz-question-text">
                {question.questionText}
              </h3>

              <div className="quiz-options">
                {question.options?.map((option, optionIndex) => (
                  <label
                    className={`quiz-option ${
                      answers[question._id] === optionIndex
                        ? "selected"
                        : ""
                    }`}
                    key={optionIndex}
                  >
                    <input
                      type="radio"
                      name={question._id}
                      checked={
                        answers[question._id] === optionIndex
                      }
                      disabled={submitting}
                      onChange={() =>
                        handleAnswerChange(
                          question._id,
                          optionIndex
                        )
                      }
                    />

                    <span className="option-letter">
                      {String.fromCharCode(65 + optionIndex)}
                    </span>

                    <span className="option-text">
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="quiz-progress-section">
          <div className="progress-heading">
            <span>Quiz Progress</span>
            <strong>
              {answeredCount} / {totalQuestions} Answered
            </strong>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <p className="progress-description">
            {answeredCount === totalQuestions
              ? "All questions answered. You can submit your quiz."
              : `${totalQuestions - answeredCount} question(s) remaining.`}
          </p>
        </div>

        {error && (
          <p className="quiz-submit-error">{error}</p>
        )}

        <div className="quiz-submit-section">
          <div className="answered-info">
            <span className="answered-icon">✓</span>
            <div>
              <strong>
                {answeredCount} / {totalQuestions}
              </strong>
              <small>Questions Answered</small>
            </div>
          </div>

          <button
            className="quiz-back-btn"
            disabled={submitting}
            onClick={() => navigate("/student/quizzes")}
          >
            ← Back to Quizzes
          </button>

          <button
            className="quiz-submit-btn"
            disabled={submitting}
            onClick={() => setShowConfirmModal(true)}
          >
            {submitting ? "Submitting..." : "Submit Quiz →"}
          </button>
        </div>
      </main>

      {/* SUBMIT CONFIRMATION POPUP */}
      {showConfirmModal && (
        <div className="quiz-modal-overlay">
          <div
            className="quiz-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quiz-confirm-title"
          >
            <div className="quiz-modal-icon">?</div>

            <h2 id="quiz-confirm-title">
              Submit Your Quiz?
            </h2>

            <p>
              Are you sure you want to submit this quiz? You cannot
              change your answers after submission.
            </p>

            <div className="quiz-modal-summary">
              <div>
                <span>Answered</span>
                <strong>
                  {answeredCount} / {totalQuestions}
                </strong>
              </div>

              <div>
                <span>Unanswered</span>
                <strong>
                  {totalQuestions - answeredCount}
                </strong>
              </div>
            </div>

            <div className="quiz-modal-actions">
              <button
                type="button"
                className="quiz-modal-cancel"
                onClick={() => setShowConfirmModal(false)}
                disabled={submitting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="quiz-modal-confirm"
                onClick={() => handleSubmit(false)}
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Yes, Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentQuizAttempt;
