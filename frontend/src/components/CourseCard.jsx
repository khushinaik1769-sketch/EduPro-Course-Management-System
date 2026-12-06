
import { Link, useNavigate } from "react-router-dom";

import {
  Star,
  Users,
  Clock,
  ArrowRight,
  GraduationCap,
} from "lucide-react";

function CourseCard({ course, onEnroll }) {
  const navigate = useNavigate();

  if (!course) return null;

  const {
    _id,
    id,
    title = "Untitled Course",
    description = "Explore this course and improve your skills.",
    thumbnail,
    instructor,
    price = 0,
    rating = 4.5,
    students = 0,
    duration = "Self Paced",
    category = "Development",
  } = course;

  const courseId = _id || id;

  const instructorName =
    typeof instructor === "string"
      ? instructor
      : instructor?.name || "EduPro Instructor";

  const handleEnroll = () => {
    if (!courseId) {
      alert("Course ID is missing!");
      return;
    }

    // Free course: use existing enrollment handler
    if (Number(price) === 0) {
      if (onEnroll) {
        onEnroll(course);
      } else {
        alert("Free course enrollment handler is not configured.");
      }
      return;
    }

    // Paid course: open demo payment page
    navigate(`/student/payment/${courseId}`, {
      state: { course },
    });
  };

  return (
    <article className="course-card">

      <div className="course-card-image">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={title}
            className="course-thumbnail"
          />
        ) : (
          <div className="course-placeholder">
            <GraduationCap size={55} />
            <span>{category}</span>
          </div>
        )}

        <span className="course-category">
          {category}
        </span>
      </div>

      <div className="course-card-body">

        <div className="course-instructor">
          <span>By {instructorName}</span>

          <span className="course-rating">
            <Star size={14} fill="currentColor" />
            {Number(rating).toFixed(1)}
          </span>
        </div>

        <h3 className="course-title">{title}</h3>

        <p className="course-description">
          {description}
        </p>

        <div className="course-meta">
          <span>
            <Users size={14} />
            {students} Students
          </span>

          <span>
            <Clock size={14} />
            {duration}
          </span>
        </div>

        <div className="course-card-footer">

          <div className="course-price">
            {Number(price) === 0
              ? "Free"
              : `₹${Number(price).toLocaleString("en-IN")}`}
          </div>

          <div className="course-card-actions">

            {courseId && (
              <Link
                to={`/student/courses/${courseId}`}
                className="course-enroll-btn"
              >
                View Course
                <ArrowRight size={15} />
              </Link>
            )}

            <button
              type="button"
              className="course-enroll-btn"
              onClick={handleEnroll}
            >
              {Number(price) === 0
                ? "Enroll Free"
                : "Enroll Now"}
              <ArrowRight size={15} />
            </button>

          </div>
        </div>

      </div>
    </article>
  );
}

export default CourseCard;
