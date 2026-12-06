
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  ClipboardList,
  Clock,
  BookOpen,
  CheckCircle,
} from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";
import { createQuiz } from "../../services/quizService";

const emptyQuestion = () => ({
  questionText: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  marks: 1,
});

const CreateQuiz = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    courseId: "",
    duration: 30,
    passingMarks: 5,
  });

  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      const response = await api.get("/courses/my-courses");

      const courseData = Array.isArray(response.data)
        ? response.data
        : response.data.courses || [];

      setCourses(courseData);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your courses."
      );
    } finally {
      setLoadingCourses(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, emptyQuestion()]);
  };

  const removeQuestion = (index) => {
    if (questions.length === 1) {
      setError("At least one question is required.");
      return;
    }

    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const updateQuestion = (index, value) => {
    setQuestions((prev) =>
      prev.map((question, i) =>
        i === index ? { ...question, questionText: value } : question
      )
    );
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    setQuestions((prev) =>
      prev.map((question, i) => {
        if (i !== questionIndex) return question;

        const updatedOptions = [...question.options];
        updatedOptions[optionIndex] = value;

        return { ...question, options: updatedOptions };
      })
    );
  };

  const updateCorrectAnswer = (questionIndex, optionIndex) => {
    setQuestions((prev) =>
      prev.map((question, i) =>
        i === questionIndex
          ? { ...question, correctAnswer: optionIndex }
          : question
      )
    );
  };

  const updateMarks = (index, value) => {
    setQuestions((prev) =>
      prev.map((question, i) =>
        i === index ? { ...question, marks: value } : question
      )
    );
  };

  const totalMarks = questions.reduce(
    (total, question) => total + Number(question.marks || 0),
    0
  );

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError("Please enter quiz title.");
      return false;
    }

    if (!formData.courseId) {
      setError("Please select a course.");
      return false;
    }

    if (!formData.duration || Number(formData.duration) <= 0) {
      setError("Please enter a valid duration.");
      return false;
    }

    if (
      formData.passingMarks === "" ||
      Number(formData.passingMarks) < 0 ||
      Number(formData.passingMarks) > totalMarks
    ) {
      setError("Passing marks must be between 0 and total marks.");
      return false;
    }

    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];

      if (!question.questionText.trim()) {
        setError(`Please enter Question ${i + 1}.`);
        return false;
      }

      if (question.options.some((option) => !option.trim())) {
        setError(`Please fill all four options in Question ${i + 1}.`);
        return false;
      }

      if (!question.marks || Number(question.marks) <= 0) {
        setError(`Please enter valid marks for Question ${i + 1}.`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateForm()) return;

    try {
      setSaving(true);

      const quizData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        courseId: formData.courseId,
        duration: Number(formData.duration),
        passingMarks: Number(formData.passingMarks),
        questions: questions.map((question) => ({
          questionText: question.questionText.trim(),
          options: question.options.map((option) => option.trim()),
          correctAnswer: Number(question.correctAnswer),
          marks: Number(question.marks),
        })),
      };

      const response = await createQuiz(quizData);

      setSuccess(response.message || "Quiz created successfully!");

      setTimeout(() => {
        navigate("/instructor/quizzes");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create quiz. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="instructor-dashboard">
      <Sidebar role="instructor" />

      <main className="instructor-main">
        <Navbar />

        {/* UPDATED CLASS ADDED HERE */}
        <div className="instructor-content create-quiz-content max-w-5xl mx-auto">

          {/* PAGE HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <Link
                to="/instructor/quizzes"
                className="inline-flex items-center gap-2 text-blue-600 mb-4 hover:text-blue-800"
              >
                <ArrowLeft size={18} />
                Back to Quizzes
              </Link>

              <h1 className="text-3xl font-bold text-gray-900">
                Create New Quiz
              </h1>

              <p className="text-gray-500 mt-2">
                Create an assessment for your students.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm bg-blue-50 text-blue-700 px-4 py-3 rounded-xl">
              <ClipboardList size={20} />
              Quiz Builder
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* QUIZ INFORMATION */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                  <BookOpen size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Quiz Information
                  </h2>
                  <p className="text-sm text-gray-500">
                    Enter basic quiz details.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Quiz Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter quiz title"
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter quiz description"
                    rows="3"
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Select Course *
                  </label>
                  <select
                    name="courseId"
                    value={formData.courseId}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">
                      {loadingCourses ? "Loading courses..." : "Select a course"}
                    </option>

                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>
                        {course.title}
                      </option>
                    ))}
                  </select>

                  {!loadingCourses && courses.length === 0 && (
                    <p className="text-sm text-red-500 mt-2">
                      No courses found. Create a course first.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Duration (Minutes) *
                  </label>
                  <div className="relative">
                    <Clock
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="number"
                      name="duration"
                      min="1"
                      value={formData.duration}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Passing Marks *
                  </label>
                  <input
                    type="number"
                    name="passingMarks"
                    min="0"
                    value={formData.passingMarks}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Total Marks
                  </label>
                  <div className="w-full bg-gray-100 rounded-xl px-4 py-3 font-semibold text-blue-700">
                    {totalMarks} Marks
                  </div>
                </div>
              </div>
            </section>

            {/* QUESTIONS SECTION */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Questions
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Add questions and select their correct answers.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addQuestion}
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl"
                >
                  <Plus size={18} />
                  Add Question
                </button>
              </div>

              <div className="space-y-6">
                {questions.map((question, questionIndex) => (
                  <div
                    key={questionIndex}
                    className="border border-gray-200 rounded-2xl p-5 bg-gray-50"
                  >
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="font-semibold text-gray-800">
                        Question {questionIndex + 1}
                      </h3>

                      <button
                        type="button"
                        onClick={() => removeQuestion(questionIndex)}
                        className="flex items-center gap-2 text-red-500 hover:text-red-700 text-sm"
                      >
                        <Trash2 size={17} />
                        Remove
                      </button>
                    </div>

                    <div className="mb-5">
                      <label className="block text-sm font-medium mb-2">
                        Question *
                      </label>
                      <textarea
                        value={question.questionText}
                        onChange={(e) =>
                          updateQuestion(questionIndex, e.target.value)
                        }
                        placeholder={`Enter question ${questionIndex + 1}`}
                        rows="2"
                        className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div className="mb-5">
                      <label className="block text-sm font-medium mb-3">
                        Answer Options *
                      </label>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {question.options.map((option, optionIndex) => (
                          <div
                            key={optionIndex}
                            className={`flex items-center gap-3 bg-white border rounded-xl p-3 ${
                              question.correctAnswer === optionIndex
                                ? "border-green-500 ring-1 ring-green-200"
                                : "border-gray-300"
                            }`}
                          >
                            <span className="font-semibold text-gray-500">
                              {String.fromCharCode(65 + optionIndex)}.
                            </span>

                            <input
                              type="text"
                              value={option}
                              onChange={(e) =>
                                updateOption(
                                  questionIndex,
                                  optionIndex,
                                  e.target.value
                                )
                              }
                              placeholder={`Option ${String.fromCharCode(65 + optionIndex)}`}
                              className="flex-1 min-w-0 outline-none text-sm"
                              required
                            />

                            <label
                              className="flex items-center gap-1 text-xs text-green-700 cursor-pointer whitespace-nowrap"
                              title="Select as correct answer"
                            >
                              <input
                                type="radio"
                                name={`correct-${questionIndex}`}
                                checked={question.correctAnswer === optionIndex}
                                onChange={() =>
                                  updateCorrectAnswer(questionIndex, optionIndex)
                                }
                              />
                              Correct
                            </label>
                          </div>
                        ))}
                      </div>

                      <p className="text-xs text-gray-500 mt-3">
                        Select the radio button next to the correct answer.
                      </p>
                    </div>

                    <div className="max-w-xs">
                      <label className="block text-sm font-medium mb-2">
                        Question Marks *
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={question.marks}
                        onChange={(e) =>
                          updateMarks(questionIndex, e.target.value)
                        }
                        className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* TOTAL SUMMARY */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-6 flex flex-wrap justify-between gap-4">
              <div>
                <p className="text-sm text-blue-700">Total Questions</p>
                <h3 className="text-2xl font-bold text-blue-900">
                  {questions.length}
                </h3>
              </div>

              <div>
                <p className="text-sm text-blue-700">Total Marks</p>
                <h3 className="text-2xl font-bold text-blue-900">
                  {totalMarks}
                </h3>
              </div>

              <div>
                <p className="text-sm text-blue-700">Duration</p>
                <h3 className="text-2xl font-bold text-blue-900">
                  {formData.duration} min
                </h3>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-5">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 mb-5 flex items-center gap-2">
                <CheckCircle size={20} />
                {success}
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 mb-10">
              <Link
                to="/instructor/quizzes"
                className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 text-center hover:bg-gray-100"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving || loadingCourses || courses.length === 0}
                className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-7 py-3 rounded-xl font-medium"
              >
                <Save size={19} />
                {saving ? "Creating Quiz..." : "Create Quiz"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CreateQuiz;
