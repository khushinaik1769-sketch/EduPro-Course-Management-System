
const mongoose = require("mongoose");

// 1. Learning Resource Schema
const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "",
      trim: true,
    },

    url: {
      type: String,
      default: "",
    },

    type: {
      type: String,
      enum: ["PDF", "LINK", "DOCUMENT", "OTHER"],
      default: "LINK",
    },
  },
  { _id: false }
);

// 2. Lesson Schema
const lessonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Lesson title is required"],
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    // YouTube video URL
    videoUrl: {
      type: String,
      default: "",
    },

    // Study Notes
    notes: {
      type: String,
      default: "",
    },

    // PDF Notes URL
    notesPdf: {
      type: String,
      default: "",
    },

    // Additional Resources
    resources: {
      type: [resourceSchema],
      default: [],
    },

    order: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

// 3. Module Schema
const moduleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    lessons: {
      type: [lessonSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// 4. Course Schema
const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Course description is required"],
    },

    category: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      default: 0,
      min: 0,
    },

    duration: {
      type: String,
      default: "",
    },

    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },

    thumbnail: {
      type: String,
      default: "",
    },

    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Direct Lessons
    lessons: {
      type: [lessonSchema],
      default: [],
    },

    // Course Modules
    modules: {
      type: [moduleSchema],
      default: [],
    },

    enrolledStudents: {
      type: Number,
      default: 0,
    },

    revenue: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Course = mongoose.model("Course", courseSchema);

module.exports = Course;
