
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Upload,
  Image,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import api from "../../services/api";

function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    price: "",
    duration: "",
    level: "Beginner",
  });

  const [thumbnail, setThumbnail] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch existing course details
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/courses/${id}`);

        const course =
          response.data.course || response.data;

        setFormData({
          title: course.title || "",
          description: course.description || "",
          category: course.category || "",
          price: course.price ?? "",
          duration: course.duration || "",
          level: course.level || "Beginner",
        });

        setPreview(course.thumbnail || "");
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load course details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id]);

  // Handle text input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle new thumbnail
  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      return;
    }

    setError("");
    setThumbnail(file);
    setPreview(URL.createObjectURL(file));
  };

  // Remove selected thumbnail preview
  const removeThumbnail = () => {
    setThumbnail(null);
    setPreview("");
  };

  // Update course
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.category ||
      formData.price === "" ||
      !formData.duration.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (thumbnail) {
        data.append("thumbnail", thumbnail);
      }

      await api.put(`/courses/${id}`, data);

      alert("Course updated successfully!");
      navigate("/instructor/my-courses");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update course. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-loading">
        <Loader2 className="edit-spinner" size={35} />
        <p>Loading course details...</p>
      </div>
    );
  }

  return (
    <div className="edit-course-page">
      <Sidebar role="instructor" />

      <div className="edit-course-main">
        <Navbar />

        <div className="edit-course-content">
          <button
            className="edit-back-btn"
            onClick={() => navigate("/instructor/my-courses")}
          >
            <ArrowLeft size={18} />
            Back to My Courses
          </button>

          <div className="edit-heading">
            <div>
              <span className="edit-eyebrow">
                INSTRUCTOR PANEL
              </span>

              <h1>Edit Course</h1>

              <p>
                Update your course information and keep
                your students informed.
              </p>
            </div>

            <div className="edit-heading-icon">
              <Image size={30} />
            </div>
          </div>

          {error && (
            <div className="edit-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form
            className="edit-course-form"
            onSubmit={handleSubmit}
          >
            <div className="edit-form-grid">
              <div className="edit-form-left">
                <div className="edit-section-title">
                  <h2>Course Information</h2>
                  <p>Update the basic course details.</p>
                </div>

                <div className="edit-form-group">
                  <label>Course Title *</label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter course title"
                    required
                  />
                </div>

                <div className="edit-form-group">
                  <label>Description *</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe what students will learn..."
                    rows="6"
                    required
                  />
                </div>

                <div className="edit-form-row">
                  <div className="edit-form-group">
                    <label>Category *</label>

                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Category</option>
                      <option value="Web Development">
                        Web Development
                      </option>
                      <option value="Programming">
                        Programming
                      </option>
                      <option value="Data Science">
                        Data Science
                      </option>
                      <option value="Database">
                        Database
                      </option>
                      <option value="Cloud Computing">
                        Cloud Computing
                      </option>
                      <option value="Design">
                        Design
                      </option>
                    </select>
                  </div>

                  <div className="edit-form-group">
                    <label>Course Level *</label>

                    <select
                      name="level"
                      value={formData.level}
                      onChange={handleChange}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">
                        Intermediate
                      </option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div className="edit-form-row">
                  <div className="edit-form-group">
                    <label>Price (₹) *</label>

                    <input
                      type="number"
                      name="price"
                      min="0"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="Enter price"
                      required
                    />
                  </div>

                  <div className="edit-form-group">
                    <label>Duration *</label>

                    <input
                      type="text"
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      placeholder="Example: 8 Weeks"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="edit-form-right">
                <div className="edit-section-title">
                  <h2>Course Thumbnail</h2>
                  <p>Update your course cover image.</p>
                </div>

                <div className="edit-thumbnail-box">
                  {preview ? (
                    <div className="edit-preview-wrapper">
                      <img
                        src={preview}
                        alt="Course thumbnail preview"
                        className="edit-thumbnail-preview"
                      />

                      <button
                        type="button"
                        className="edit-remove-image"
                        onClick={removeThumbnail}
                        aria-label="Remove thumbnail"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  ) : (
                    <div className="edit-upload-placeholder">
                      <Upload size={32} />
                      <h3>Upload Thumbnail</h3>
                      <p>PNG, JPG or WEBP (Max 5MB)</p>
                    </div>
                  )}

                  <label
                    className="edit-upload-btn"
                    htmlFor="course-thumbnail"
                  >
                    <Upload size={17} />
                    Choose New Image
                  </label>

                  <input
                    id="course-thumbnail"
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailChange}
                    hidden
                  />
                </div>

                <div className="edit-image-note">
                  <AlertCircle size={16} />
                  <span>
                    If you don't select a new image,
                    your existing thumbnail will remain unchanged.
                  </span>
                </div>
              </div>
            </div>

            <div className="edit-form-footer">
              <button
                type="button"
                className="edit-cancel-btn"
                onClick={() =>
                  navigate("/instructor/my-courses")
                }
              >
                Cancel
              </button>

              <button
                type="submit"
                className="edit-save-btn"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="edit-button-spinner" size={18} />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Update Course
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditCourse;
