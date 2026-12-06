
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Upload,
  Image,
  IndianRupee,
  Clock,
  Plus,
  Trash2,
  Video,
  FileText,
  Link as LinkIcon,
  Layers,
} from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

const CreateCourse = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    price: "",
    duration: "",
    level: "Beginner",
  });

  const [modules, setModules] = useState([
    {
      title: "Module 1",
      lessons: [
        {
          title: "",
          description: "",
          videoUrl: "",
          notes: "",
          notesPdf: "",
          order: 1,
        },
      ],
    },
  ]);

  const [thumbnail, setThumbnail] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const totalLessons = modules.reduce(
    (total, module) => total + module.lessons.length,
    0
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleThumbnail = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setError("");
    setThumbnail(file);
    setPreview(URL.createObjectURL(file));
  };

  // Add Module
  const addModule = () => {
    setModules((prev) => [
      ...prev,
      {
        title: `Module ${prev.length + 1}`,
        lessons: [
          {
            title: "",
            description: "",
            videoUrl: "",
            notes: "",
            notesPdf: "",
            order: 1,
          },
        ],
      },
    ]);
  };

  // Remove Module
  const removeModule = (moduleIndex) => {
    setModules((prev) =>
      prev.filter((_, index) => index !== moduleIndex)
    );
  };

  // Update Module Title
  const updateModuleTitle = (moduleIndex, value) => {
    setModules((prev) =>
      prev.map((module, index) =>
        index === moduleIndex
          ? { ...module, title: value }
          : module
      )
    );
  };

  // Add Lesson
  const addLesson = (moduleIndex) => {
    setModules((prev) =>
      prev.map((module, index) => {
        if (index !== moduleIndex) return module;

        return {
          ...module,
          lessons: [
            ...module.lessons,
            {
              title: "",
              description: "",
              videoUrl: "",
              notes: "",
              notesPdf: "",
              order: module.lessons.length + 1,
            },
          ],
        };
      })
    );
  };

  // Remove Lesson
  const removeLesson = (moduleIndex, lessonIndex) => {
    setModules((prev) =>
      prev.map((module, index) => {
        if (index !== moduleIndex) return module;

        return {
          ...module,
          lessons: module.lessons
            .filter((_, i) => i !== lessonIndex)
            .map((lesson, i) => ({
              ...lesson,
              order: i + 1,
            })),
        };
      })
    );
  };

  // Update Lesson
  const updateLesson = (
    moduleIndex,
    lessonIndex,
    field,
    value
  ) => {
    setModules((prev) =>
      prev.map((module, mIndex) => {
        if (mIndex !== moduleIndex) return module;

        return {
          ...module,
          lessons: module.lessons.map((lesson, lIndex) =>
            lIndex === lessonIndex
              ? { ...lesson, [field]: value }
              : lesson
          ),
        };
      })
    );
  };

  const isValidVideoUrl = (url) => {
    if (!url.trim()) return true;

    try {
      const parsed = new URL(url);

      return (
        ["www.youtube.com", "youtube.com", "youtu.be", "m.youtube.com"].includes(
          parsed.hostname
        ) ||
        parsed.hostname === "www.youtube-nocookie.com"
      );
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.category ||
      !formData.duration.trim() ||
      formData.price === ""
    ) {
      setError("Please fill in all required course fields.");
      return;
    }

    if (Number(formData.price) < 0) {
      setError("Price cannot be negative.");
      return;
    }

    if (modules.length === 0) {
      setError("Please add at least one module.");
      return;
    }

    for (let m = 0; m < modules.length; m++) {
      if (!modules[m].title.trim()) {
        setError(`Please enter a title for Module ${m + 1}.`);
        return;
      }

      if (modules[m].lessons.length === 0) {
        setError(`Please add at least one lesson in Module ${m + 1}.`);
        return;
      }

      for (let l = 0; l < modules[m].lessons.length; l++) {
        const lesson = modules[m].lessons[l];

        if (!lesson.title.trim()) {
          setError(
            `Please enter the title of Lesson ${l + 1} in Module ${m + 1}.`
          );
          return;
        }

        if (!isValidVideoUrl(lesson.videoUrl)) {
          setError(
            `Please enter a valid YouTube URL in Lesson ${l + 1}.`
          );
          return;
        }
      }
    }

    try {
      setLoading(true);

      const courseData = new FormData();

      courseData.append("title", formData.title.trim());
      courseData.append("description", formData.description.trim());
      courseData.append("category", formData.category);
      courseData.append("price", formData.price);
      courseData.append("duration", formData.duration.trim());
      courseData.append("level", formData.level);

      // Save curriculum as JSON
      const preparedModules = modules.map((module) => ({
        title: module.title.trim(),
        lessons: module.lessons.map((lesson, index) => ({
          title: lesson.title.trim(),
          description: lesson.description.trim(),
          videoUrl: lesson.videoUrl.trim(),
          notes: lesson.notes.trim(),
          notesPdf: lesson.notesPdf.trim(),
          order: index + 1,
        })),
      }));

      courseData.append("modules", JSON.stringify(preparedModules));

      if (thumbnail) {
        courseData.append("thumbnail", thumbnail);
      }

      await api.post("/courses", courseData);

      alert("Course created successfully!");
      navigate("/instructor/my-courses");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to create course. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-course-layout">
      <Sidebar role="instructor" />

      <main className="create-course-main">
        <Navbar />

        <div className="create-course-content">
          <button
            type="button"
            className="back-dashboard-btn"
            onClick={() => navigate("/instructor/dashboard")}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="create-course-heading">
            <div className="create-course-heading-icon">
              <BookOpen size={27} />
            </div>

            <div>
              <span className="dashboard-label">
                COURSE MANAGEMENT
              </span>

              <h1>Create New Course</h1>

              <p>
                Add course details, modules, video lectures and study notes.
              </p>
            </div>
          </div>

          <form
            className="create-course-form"
            onSubmit={handleSubmit}
          >
            <div className="create-course-form-grid">
              {/* LEFT COLUMN */}
              <div className="create-course-fields">
                <section className="create-course-section">
                  <h2>Basic Information</h2>

                  <div className="create-course-field">
                    <label>Course Title *</label>

                    <input
                      type="text"
                      name="title"
                      placeholder="e.g. Complete MongoDB Course"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="create-course-field">
                    <label>Course Description *</label>

                    <textarea
                      name="description"
                      placeholder="Describe what students will learn..."
                      rows="6"
                      value={formData.description}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="create-course-field">
                    <label>Category *</label>

                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Category</option>
                      <option value="Web Development">Web Development</option>
                      <option value="Programming">Programming</option>
                      <option value="Data Science">Data Science</option>
                      <option value="Cloud Computing">Cloud Computing</option>
                      <option value="Database">Database</option>
                      <option value="Mobile Development">Mobile Development</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </section>

                {/* COURSE DETAILS */}
                <section className="create-course-section">
                  <h2>Course Details</h2>

                  <div className="create-course-two-columns">
                    <div className="create-course-field">
                      <label>
                        <IndianRupee size={15} />
                        Course Price *
                      </label>

                      <input
                        type="number"
                        name="price"
                        placeholder="Enter price"
                        min="0"
                        value={formData.price}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="create-course-field">
                      <label>
                        <Clock size={15} />
                        Duration *
                      </label>

                      <input
                        type="text"
                        name="duration"
                        placeholder="e.g. 8 Weeks"
                        value={formData.duration}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="create-course-field">
                    <label>Course Level</label>

                    <select
                      name="level"
                      value={formData.level}
                      onChange={handleChange}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </section>

                {/* COURSE CURRICULUM */}
                <section className="create-course-section curriculum-section">
                  <div className="curriculum-heading">
                    <div>
                      <h2>
                        <Layers size={21} />
                        Course Curriculum
                      </h2>

                      <p>
                        Add modules and lessons for your students.
                      </p>
                    </div>

                    <span className="lesson-count">
                      {totalLessons} Lessons
                    </span>
                  </div>

                  {modules.map((module, moduleIndex) => (
                    <div
                      className="module-card"
                      key={moduleIndex}
                    >
                      <div className="module-header">
                        <div className="create-course-field module-title-field">
                          <label>
                            Module {moduleIndex + 1} Title *
                          </label>

                          <input
                            type="text"
                            value={module.title}
                            onChange={(e) =>
                              updateModuleTitle(moduleIndex, e.target.value)
                            }
                            placeholder="e.g. MongoDB Fundamentals"
                            required
                          />
                        </div>

                        {modules.length > 1 && (
                          <button
                            type="button"
                            className="remove-content-btn"
                            onClick={() => removeModule(moduleIndex)}
                          >
                            <Trash2 size={17} />
                            Remove
                          </button>
                        )}
                      </div>

                      {module.lessons.map((lesson, lessonIndex) => (
                        <div
                          className="lesson-form-card"
                          key={lessonIndex}
                        >
                          <div className="lesson-form-heading">
                            <h3>
                              <BookOpen size={17} />
                              Lesson {lessonIndex + 1}
                            </h3>

                            {module.lessons.length > 1 && (
                              <button
                                type="button"
                                className="remove-content-btn"
                                onClick={() =>
                                  removeLesson(moduleIndex, lessonIndex)
                                }
                              >
                                <Trash2 size={15} />
                                Remove
                              </button>
                            )}
                          </div>

                          <div className="create-course-field">
                            <label>Lesson Title *</label>

                            <input
                              type="text"
                              placeholder="e.g. Introduction to MongoDB"
                              value={lesson.title}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "title",
                                  e.target.value
                                )
                              }
                              required
                            />
                          </div>

                          <div className="create-course-field">
                            <label>Lesson Description</label>

                            <textarea
                              rows="2"
                              placeholder="What will students learn in this lesson?"
                              value={lesson.description}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "description",
                                  e.target.value
                                )
                              }
                            />
                          </div>

                          <div className="create-course-field">
                            <label>
                              <Video size={16} />
                              YouTube Video URL
                            </label>

                            <input
                              type="url"
                              placeholder="https://www.youtube.com/watch?v=..."
                              value={lesson.videoUrl}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "videoUrl",
                                  e.target.value
                                )
                              }
                            />

                            <small>
                              Copy the video link from YouTube using Share → Copy Link.
                            </small>
                          </div>

                          <div className="create-course-field">
                            <label>
                              <FileText size={16} />
                              Study Notes
                            </label>

                            <textarea
                              rows="5"
                              placeholder="Write your lesson notes here..."
                              value={lesson.notes}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "notes",
                                  e.target.value
                                )
                              }
                            />
                          </div>

                          <div className="create-course-field">
                            <label>
                              <LinkIcon size={16} />
                              PDF Notes URL
                            </label>

                            <input
                              type="url"
                              placeholder="Paste your PDF link here"
                              value={lesson.notesPdf}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "notesPdf",
                                  e.target.value
                                )
                              }
                            />

                            <small>
                              Paste a publicly accessible PDF link.
                            </small>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        className="add-content-btn"
                        onClick={() => addLesson(moduleIndex)}
                      >
                        <Plus size={17} />
                        Add Lesson
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="add-module-btn"
                    onClick={addModule}
                  >
                    <Plus size={18} />
                    Add New Module
                  </button>
                </section>
              </div>

              {/* RIGHT COLUMN */}
              <div className="create-course-upload-column">
                <section className="create-course-section">
                  <h2>Course Thumbnail</h2>

                  <p className="upload-description">
                    Upload an attractive image for your course.
                    Maximum size: 5 MB.
                  </p>

                  <label className="thumbnail-upload-box">
                    {preview ? (
                      <img
                        src={preview}
                        alt="Course thumbnail preview"
                        className="thumbnail-preview"
                      />
                    ) : (
                      <>
                        <div className="upload-icon">
                          <Image size={34} />
                        </div>

                        <Upload size={22} />

                        <strong>Upload Course Image</strong>

                        <span>PNG, JPG or WEBP</span>
                      </>
                    )}

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleThumbnail}
                      hidden
                    />
                  </label>

                  {thumbnail && (
                    <p className="selected-file-name">
                      Selected: {thumbnail.name}
                    </p>
                  )}

                  <p className="upload-tip">
                    Recommended: 1280 × 720 pixels
                  </p>
                </section>

                <div className="course-publish-info">
                  <BookOpen size={22} />

                  <h3>Ready to Publish?</h3>

                  <p>
                    Check your course information, lessons, videos and notes
                    before submitting.
                  </p>

                  <div className="publish-summary">
                    <p>
                      <Layers size={16} />
                      Modules: {modules.length}
                    </p>

                    <p>
                      <BookOpen size={16} />
                      Total Lessons: {totalLessons}
                    </p>

                    <p>
                      <Video size={16} />
                      Videos:{" "}
                      {modules.reduce(
                        (total, module) =>
                          total +
                          module.lessons.filter(
                            (lesson) => lesson.videoUrl.trim()
                          ).length,
                        0
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="create-course-error">
                {error}
              </div>
            )}

            <div className="create-course-actions">
              <button
                type="button"
                className="course-cancel-btn"
                onClick={() => navigate("/instructor/dashboard")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="course-submit-btn"
                disabled={loading}
              >
                {loading ? "Creating Course..." : "Create Course"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CreateCourse;
