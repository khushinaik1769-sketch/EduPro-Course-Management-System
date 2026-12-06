
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  BookOpen,
  PlayCircle,
  FileText,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  ExternalLink,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import api from "../../services/api";

// Convert YouTube URLs into embed URLs
const getVideoEmbedUrl = (url) => {
  if (!url) return "";

  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace("www.", "");
    let videoId = "";

    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/")[1];
    } else if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v");
      } else if (
        parsed.pathname.startsWith("/embed/") ||
        parsed.pathname.startsWith("/shorts/")
      ) {
        videoId = parsed.pathname.split("/")[2];
      }
    }

    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }

    return url;
  } catch {
    return "";
  }
};

function CourseLearning() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/courses/${id}`);
        const courseData = response.data.course || response.data;

        setCourse(courseData);

        const directLessons = Array.isArray(courseData.lessons)
          ? courseData.lessons.map((lesson) => ({
              ...lesson,
              moduleTitle: lesson.moduleTitle || "General Lessons",
            }))
          : [];

        const moduleLessons = Array.isArray(courseData.modules)
          ? courseData.modules.flatMap((module) =>
              Array.isArray(module.lessons)
                ? module.lessons.map((lesson) => ({
                    ...lesson,
                    moduleTitle: module.title || "Course Module",
                  }))
                : []
            )
          : [];

        // Combine direct lessons and module lessons
        const allLessons = [...directLessons, ...moduleLessons];

        // Remove duplicate lessons
        const uniqueLessons = allLessons.filter(
          (lesson, index, self) =>
            index ===
            self.findIndex((item) =>
              item._id && lesson._id
                ? item._id === lesson._id
                : item.title === lesson.title &&
                  item.moduleTitle === lesson.moduleTitle
            )
        );

        setLessons(uniqueLessons);
        setSelectedIndex(0);
      } catch (err) {
        console.error("Course learning error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load course lessons."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchCourse();
  }, [id]);

  const selectedLesson = lessons[selectedIndex];

  const videoUrl = selectedLesson
    ? getVideoEmbedUrl(selectedLesson.videoUrl)
    : "";

  const notes =
    selectedLesson?.notes ||
    selectedLesson?.content ||
    selectedLesson?.description ||
    "";

  const resources = Array.isArray(selectedLesson?.resources)
    ? selectedLesson.resources
    : [];

  const goToPrevious = () => {
    setSelectedIndex((previous) => Math.max(0, previous - 1));
  };

  const goToNext = () => {
    setSelectedIndex((previous) =>
      Math.min(lessons.length - 1, previous + 1)
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" size={35} />
        <p className="ml-3">Loading course...</p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-red-500">
          {error || "Course not found"}
        </p>
        <Link to="/student/my-learning">
          Back to My Learning
        </Link>
      </div>
    );
  }

  return (
    <div className="all-courses-page course-learning-page">
      <Sidebar role="student" />

      <div className="all-courses-main">
        <Navbar />

        <div className="all-courses-content">
          <Link
            to={`/student/progress/${id}`}
            className="inline-flex items-center gap-2 mb-5 text-blue-600"
          >
            <ChevronLeft size={18} />
            Back to Course Progress
          </Link>

          <div className="mb-6">
            <h1 className="text-3xl font-bold">
              {course.title}
            </h1>

            <p className="text-gray-500 mt-2">
              Learn step by step with video lectures and study notes.
            </p>
          </div>

          {lessons.length === 0 ? (
            <div className="all-course-card p-8 text-center">
              <BookOpen size={45} className="mx-auto mb-4" />
              <h2 className="text-xl font-bold">
                No Lessons Available
              </h2>
              <p className="mt-2">
                The instructor has not added lessons yet.
              </p>
            </div>
          ) : (
            <>
              {/* LESSON SELECTOR */}
              <div className="all-course-card p-5 mb-6">
                <h2 className="text-xl font-bold mb-4">
                  <BookOpen className="inline mr-2" />
                  Course Lessons ({lessons.length})
                </h2>

                <div className="flex flex-col gap-3">
                  {lessons.map((lesson, index) => (
                    <button
                      key={lesson._id || index}
                      onClick={() => setSelectedIndex(index)}
                      className={`w-full text-left p-4 rounded-xl border transition ${
                        selectedIndex === index
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <PlayCircle
                          size={22}
                          className="text-blue-600 shrink-0"
                        />

                        <div>
                          <p className="font-semibold">
                            {lesson.title || `Lesson ${index + 1}`}
                          </p>

                          <p className="text-sm text-gray-500">
                            {lesson.moduleTitle}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* SELECTED LESSON */}
              <div className="all-course-card p-5 mb-6">
                <h2 className="text-2xl font-bold mb-2">
                  {selectedLesson?.title}
                </h2>

                <p className="text-gray-500 mb-5">
                  {selectedLesson?.moduleTitle}
                </p>

                {/* VIDEO LECTURE */}
                <div className="mb-7">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <PlayCircle className="text-blue-600" />
                    Video Lecture
                  </h3>

                  {videoUrl ? (
                    videoUrl.includes("youtube.com/embed/") ? (
                      <div className="w-full aspect-video rounded-xl overflow-hidden bg-black">
                        <iframe
                          src={videoUrl}
                          title={selectedLesson.title || "Course Video"}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <video
                          src={videoUrl}
                          controls
                          className="w-full rounded-xl bg-black"
                        >
                          Your browser does not support video playback.
                        </video>

                        <a
                          href={videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-blue-600"
                        >
                          Open Video <ExternalLink size={16} />
                        </a>
                      </div>
                    )
                  ) : (
                    <div className="rounded-xl bg-blue-50 border border-blue-100 p-8 text-center">
                      <PlayCircle
                        size={45}
                        className="mx-auto text-blue-500 mb-3"
                      />
                      <p className="font-semibold">
                        Video lecture not added yet.
                      </p>
                      <p className="text-sm text-gray-500 mt-2">
                        The instructor needs to add a video URL for this lesson.
                      </p>
                    </div>
                  )}
                </div>

                {/* STUDY NOTES */}
                <div className="mb-6">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <FileText className="text-blue-600" />
                    Study Notes
                  </h3>

                  <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                    {notes ? (
                      <div className="whitespace-pre-wrap leading-7">
                        {notes}
                      </div>
                    ) : (
                      <p className="text-gray-500">
                        Study notes have not been added for this lesson yet.
                      </p>
                    )}

                    {selectedLesson?.notesPdf && (
                      <a
                        href={selectedLesson.notesPdf}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 mt-4 text-blue-600 font-semibold"
                      >
                        <Download size={18} />
                        Open / Download Notes PDF
                      </a>
                    )}
                  </div>
                </div>

                {/* ADDITIONAL RESOURCES */}
                {resources.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <FileText className="text-blue-600" />
                      Additional Resources
                    </h3>

                    <div className="flex flex-col gap-3">
                      {resources.map((resource, index) => (
                        <a
                          key={index}
                          href={resource.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between gap-3 rounded-xl border p-4 hover:bg-blue-50"
                        >
                          <span className="flex items-center gap-2">
                            <FileText size={20} />
                            {resource.title || `Resource ${index + 1}`}
                          </span>

                          <ExternalLink size={18} />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* PREVIOUS / NEXT */}
                <div className="flex justify-between gap-3">
                  <button
                    onClick={goToPrevious}
                    disabled={selectedIndex === 0}
                    className="px-5 py-3 rounded-lg bg-blue-100 text-blue-700 disabled:opacity-40"
                  >
                    <ChevronLeft size={18} className="inline" />
                    Previous
                  </button>

                  <button
                    onClick={goToNext}
                    disabled={selectedIndex === lessons.length - 1}
                    className="px-5 py-3 rounded-lg bg-blue-600 text-white disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={18} className="inline" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default CourseLearning;
