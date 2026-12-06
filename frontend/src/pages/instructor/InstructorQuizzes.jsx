
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  ClipboardList,
  Clock,
  FileQuestion,
  Pencil,
  Trash2,
  Eye,
  Upload,
  RefreshCw,
} from "lucide-react";

import {
  getMyQuizzes,
  publishQuiz,
  deleteQuiz,
} from "../../services/quizService";

const InstructorQuizzes = () => {
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyQuizzes();

      setQuizzes(response.quizzes || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load quizzes."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const handlePublish = async (id) => {
    if (!window.confirm("Are you sure you want to publish this quiz?")) {
      return;
    }

    try {
      setActionLoading(id);
      await publishQuiz(id);
      await fetchQuizzes();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Failed to publish quiz."
      );
    } finally {
      setActionLoading("");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this draft quiz?")) {
      return;
    }

    try {
      setActionLoading(id);
      await deleteQuiz(id);
      await fetchQuizzes();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Failed to delete quiz."
      );
    } finally {
      setActionLoading("");
    }
  };

  const stats = {
    total: quizzes.length,
    published: quizzes.filter(q => q.status === "published").length,
    drafts: quizzes.filter(q => q.status === "draft").length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Quiz Management
            </h1>
            <p className="text-slate-500 mt-2">
              Create, manage and publish your course quizzes.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchQuizzes}
              className="flex items-center gap-2 px-4 py-3 rounded-xl border bg-white hover:bg-slate-100"
            >
              <RefreshCw size={18} />
              Refresh
            </button>

            <button
              onClick={() => navigate("/instructor/quizzes/create")}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md"
            >
              <Plus size={20} />
              Create New Quiz
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl">
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            {
              label: "Total Quizzes",
              value: stats.total,
              icon: ClipboardList,
              color: "bg-indigo-100 text-indigo-600",
            },
            {
              label: "Published",
              value: stats.published,
              icon: Eye,
              color: "bg-green-100 text-green-600",
            },
            {
              label: "Drafts",
              value: stats.drafts,
              icon: FileQuestion,
              color: "bg-amber-100 text-amber-600",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4"
              >
                <div className={`p-4 rounded-xl ${item.color}`}>
                  <Icon size={25} />
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    {item.label}
                  </p>
                  <h2 className="text-2xl font-bold text-slate-800">
                    {item.value}
                  </h2>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quiz List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-xl font-semibold text-slate-800">
              Your Quizzes
            </h2>
            <span className="text-sm text-slate-500">
              {quizzes.length} quizzes
            </span>
          </div>

          {quizzes.length === 0 ? (
            <div className="text-center py-16 px-4">
              <ClipboardList
                size={50}
                className="mx-auto text-slate-300 mb-4"
              />
              <h3 className="text-lg font-semibold text-slate-700">
                No quizzes created yet
              </h3>
              <p className="text-slate-500 mt-2">
                Create your first quiz for your students.
              </p>
              <button
                onClick={() => navigate("/instructor/quizzes/create")}
                className="mt-5 bg-indigo-600 text-white px-5 py-3 rounded-xl"
              >
                Create Your First Quiz
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {quizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  className="p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:bg-slate-50"
                >
                  <div className="flex gap-4">
                    <div className="bg-indigo-50 text-indigo-600 p-4 rounded-xl h-fit">
                      <ClipboardList size={26} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-lg text-slate-800">
                        {quiz.title}
                      </h3>

                      <p className="text-sm text-slate-500 mt-1">
                        {quiz.description || "No description"}
                      </p>

                      <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock size={15} />
                          {quiz.duration} minutes
                        </span>

                        <span className="flex items-center gap-1">
                          <FileQuestion size={15} />
                          {quiz.questions?.length || 0} Questions
                        </span>

                        <span>
                          {quiz.totalMarks || 0} Total Marks
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        quiz.status === "published"
                          ? "bg-green-100 text-green-700"
                          : quiz.status === "closed"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {quiz.status}
                    </span>

                    <button
                      onClick={() =>
                        navigate(`/instructor/quizzes/edit/${quiz._id}`)
                      }
                      className="p-2 rounded-lg border hover:bg-indigo-50 text-indigo-600"
                      title="Edit Quiz"
                    >
                      <Pencil size={17} />
                    </button>

                    {quiz.status === "draft" && (
                      <>
                        <button
                          onClick={() => handlePublish(quiz._id)}
                          disabled={actionLoading === quiz._id}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          <Upload size={16} />
                          Publish
                        </button>

                        <button
                          onClick={() => handleDelete(quiz._id)}
                          disabled={actionLoading === quiz._id}
                          className="p-2 rounded-lg border text-red-600 hover:bg-red-50 disabled:opacity-50"
                          title="Delete Quiz"
                        >
                          <Trash2 size={17} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default InstructorQuizzes;
