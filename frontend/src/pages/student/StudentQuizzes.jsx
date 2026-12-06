
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardList,
  Clock,
  FileQuestion,
  BookOpen,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Play,
} from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import { getPublishedQuizzes } from "../../services/quizService";
import "./StudentQuizzes.css";

const StudentQuizzes = () => {
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublishedQuizzes();

      const quizData = Array.isArray(response)
        ? response
        : response?.quizzes ||
          response?.data?.quizzes ||
          response?.data ||
          [];

      setQuizzes(Array.isArray(quizData) ? quizData : []);
    } catch (err) {
      console.error("Quiz fetching error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load quizzes. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const totalQuestions = quizzes.reduce(
    (total, quiz) => total + (quiz.questions?.length || 0),
    0
  );

  return (
    <div className="student-quiz-layout">
      <Sidebar role="student" />

      <main className="student-quiz-main">
        <Navbar />

        <div className="student-quiz-content">

          {/* Page Header */}
          <div className="quiz-header">
            <div>
              <h1>My Quizzes</h1>
              <p>
                View and access quizzes published by your instructors.
              </p>
            </div>

            <button
              className="quiz-refresh-button"
              onClick={fetchQuizzes}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          {/* Statistics */}
          <div className="quiz-statistics">

            <div className="quiz-stat-card">
              <div>
                <p>Available Quizzes</p>
                <h2>{quizzes.length}</h2>
              </div>
              <div className="quiz-stat-icon purple">
                <ClipboardList size={25} />
              </div>
            </div>

            <div className="quiz-stat-card">
              <div>
                <p>Total Questions</p>
                <h2>{totalQuestions}</h2>
              </div>
              <div className="quiz-stat-icon blue">
                <FileQuestion size={25} />
              </div>
            </div>

            <div className="quiz-stat-card">
              <div>
                <p>Published</p>
                <h2>{quizzes.length}</h2>
              </div>
              <div className="quiz-stat-icon green">
                <CheckCircle size={25} />
              </div>
            </div>

          </div>

          {/* Quiz Section */}
          <div className="quiz-section-header">
            <div>
              <h2>Available Quizzes</h2>
              <p>Select a quiz to test your knowledge.</p>
            </div>
            <span>{quizzes.length} Quizzes</span>
          </div>

          {/* Loading */}
          {loading && (
            <div className="quiz-status-card">
              <RefreshCw className="quiz-loading-icon" size={35} />
              <h3>Loading Quizzes...</h3>
              <p>Please wait while we fetch your quizzes.</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="quiz-error-card">
              <AlertCircle size={25} />
              <p>{error}</p>
              <button onClick={fetchQuizzes}>Try Again</button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && quizzes.length === 0 && (
            <div className="quiz-status-card">
              <ClipboardList size={48} />
              <h3>No Quizzes Available</h3>
              <p>
                Your instructors have not published any quizzes yet.
              </p>
            </div>
          )}

          {/* Quiz Cards */}
          {!loading && !error && quizzes.length > 0 && (
            <div className="quiz-card-grid">
              {quizzes.map((quiz) => (
                <div className="student-quiz-card" key={quiz._id}>

                  <div className="quiz-card-heading">
                    <div className="quiz-card-icon">
                      <ClipboardList size={25} />
                    </div>

                    <span className="published-badge">
                      <CheckCircle size={13} />
                      Published
                    </span>
                  </div>

                  <h3>{quiz.title}</h3>

                  <p className="quiz-card-description">
                    {quiz.description || "No description available."}
                  </p>

                  <div className="quiz-course">
                    <BookOpen size={17} />
                    <span>
                      {quiz.course?.title ||
                        quiz.courseId?.title ||
                        "Course Quiz"}
                    </span>
                  </div>

                  <div className="quiz-card-details">
                    <div>
                      <FileQuestion size={17} />
                      <span>
                        {quiz.questions?.length || 0} Questions
                      </span>
                    </div>

                    <div>
                      <Clock size={17} />
                      <span>{quiz.duration || 0} Minutes</span>
                    </div>
                  </div>

                  <div className="quiz-marks">
                    <div>
                      <span>Total Marks</span>
                      <strong>{quiz.totalMarks || 0}</strong>
                    </div>

                    <div>
                      <span>Passing Marks</span>
                      <strong>{quiz.passingMarks || 0}</strong>
                    </div>
                  </div>

                  <button
                    className="start-quiz-button"
                    onClick={() =>
                      navigate(`/student/quizzes/${quiz._id}/attempt`)
                    }
                  >
                    <Play size={17} />
                    Start Quiz
                  </button>

                </div>
              ))}
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default StudentQuizzes;
