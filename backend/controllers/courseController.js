
const Course = require("../models/Course");
const User = require("../models/User");
const Enrollment = require("../models/Enrollment");
const createNotification = require("../utils/createNotification");
const sendEmail = require("../utils/sendEmail");
const renderEmailTemplate = require("../utils/emailTemplate");

const parseData = (data, defaultValue = []) => {
  if (data === undefined || data === null || data === "") {
    return defaultValue;
  }

  if (typeof data === "string") {
    return JSON.parse(data);
  }

  return data;
};

const isCourseOwner = (course, userId) =>
  course.instructor.toString() === userId.toString();

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });

// 1. CREATE COURSE
const createCourse = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      price,
      duration,
      level,
      lessons,
      modules,
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, description and category are required.",
      });
    }

    const course = await Course.create({
      title,
      description,
      category,
      price: price || 0,
      duration,
      level: level || "Beginner",
      lessons: parseData(lessons, []),
      modules: parseData(modules, []),
      thumbnail: req.file ? req.file.path : "",
      instructor: req.user.id,
    });

    // Notify all active students
    try {
      const students = await User.find({
        role: "student",
        isActive: true,
      }).select("_id name email");

      // In-app notifications
      const notificationJobs = students.map((student) =>
        createNotification({
          recipient: student._id,
          sender: req.user.id,
          course: course._id,
          title: "New Course Available!",
          message: `A new course "${course.title}" has been added. Explore it and start learning!`,
          type: "new-course",
        })
      );

      const notificationResults =
        await Promise.allSettled(notificationJobs);

      const successfulNotifications =
        notificationResults.filter(
          (item) => item.status === "fulfilled"
        ).length;

      console.log(
        `New course notifications: ${successfulNotifications}/${students.length}`
      );

      // Email notifications
      const instructor = await User.findById(req.user.id)
        .select("name");

      const clientUrl =
        process.env.CLIENT_URL || "http://localhost:5173";

      const emailJobs = students
        .filter((student) => student.email)
        .map((student) => {
          const html = `
            <!DOCTYPE html>
            <html>
              <body style="font-family: Arial, sans-serif; background:#f4f6f9; padding:25px;">
                <div style="max-width:600px; margin:auto; background:#ffffff; padding:30px; border-radius:10px;">
                  <h2 style="color:#1e3a8a;">New Course Available!</h2>

                  <p>Hello ${escapeHtml(student.name || "Student")},</p>

                  <p>A new course has been published on EduPro.</p>

                  <h3 style="color:#2563eb;">${escapeHtml(course.title)}</h3>

                  <p>${escapeHtml(course.description)}</p>

                  <p><strong>Category:</strong> ${escapeHtml(course.category)}</p>
                  <p><strong>Level:</strong> ${escapeHtml(course.level || "Beginner")}</p>
                  <p><strong>Instructor:</strong> ${escapeHtml(instructor?.name || "EduPro Instructor")}</p>

                  <a href="${escapeHtml(clientUrl)}/courses"
                    style="display:inline-block; background:#2563eb; color:white; padding:12px 22px; text-decoration:none; border-radius:6px;">
                    Explore Course
                  </a>

                  <p style="margin-top:25px;">Happy Learning!</p>
                  <p><strong>EduPro Team</strong></p>
                </div>
              </body>
            </html>
          `;

          return sendEmail({
            to: student.email,
            subject: `New Course Available - ${course.title}`,
            html,
            text: `Hello ${student.name || "Student"}, a new course "${course.title}" is available on EduPro. Visit ${clientUrl}/courses to explore it.`,
          });
        });

      const emailResults = await Promise.allSettled(emailJobs);

      const successfulEmails = emailResults.filter(
        (result) =>
          result.status === "fulfilled" &&
          result.value?.success
      ).length;

      console.log(
        `New course emails: ${successfulEmails}/${emailJobs.length}`
      );
    } catch (notificationError) {
      console.error(
        "New Course Notification Error:",
        notificationError.message
      );
    }

    return res.status(201).json({
      success: true,
      message: "Course created successfully.",
      course,
    });
  } catch (error) {
    console.error("Create Course Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create course.",
      error: error.message,
    });
  }
};

// 2. GET ALL COURSES
const getAllCourses = async (req, res) => {
  try {
    const { search, category, level } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (category) filter.category = category;
    if (level) filter.level = level;

    const courses = await Course.find(filter)
      .populate("instructor", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (error) {
    console.error("Get All Courses Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch courses.",
      error: error.message,
    });
  }
};

// 3. GET COURSE BY ID
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("instructor", "name email");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    return res.status(200).json({
      success: true,
      course,
    });
  } catch (error) {
    console.error("Get Course By ID Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch course.",
      error: error.message,
    });
  }
};

// 4. GET INSTRUCTOR COURSES
const getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({
      instructor: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (error) {
    console.error("Get My Courses Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your courses.",
      error: error.message,
    });
  }
};

// 5. UPDATE COURSE
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    if (!isCourseOwner(course, req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this course.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "price",
      "duration",
      "level",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        course[field] = req.body[field];
      }
    });

    if (req.body.lessons !== undefined) {
      course.lessons = parseData(req.body.lessons, []);
    }

    if (req.body.modules !== undefined) {
      course.modules = parseData(req.body.modules, []);
    }

    if (req.file) {
      course.thumbnail = req.file.path;
    }

    await course.save();

    // Notify enrolled students
    try {
      const enrollments = await Enrollment.find({
        course: course._id,
      }).populate("student", "name email");

      const instructor = await User.findById(req.user.id)
        .select("name email");

      // Get unique enrolled students
      const uniqueStudents = [
        ...new Map(
          enrollments
            .map((item) => item.student)
            .filter((student) => student && student.email)
            .map((student) => [student._id.toString(), student])
        ).values(),
      ];

      const clientUrl =
        process.env.CLIENT_URL || "http://localhost:5173";

      const updateMessage =
        "Your instructor has updated the course details or learning content. Please check the latest updates.";

      // In-app notifications
      const notificationJobs = uniqueStudents.map((student) =>
        createNotification({
          recipient: student._id,
          sender: req.user.id,
          course: course._id,
          title: "Course Updated!",
          message: `The course "${course.title}" has been updated by your instructor. Check the latest course content.`,
          type: "course-update",
        })
      );

      const notificationResults =
        await Promise.allSettled(notificationJobs);

      const successfulNotifications =
        notificationResults.filter(
          (result) => result.status === "fulfilled"
        ).length;

      console.log(
        `Course update notifications: ${successfulNotifications}/${uniqueStudents.length}`
      );

      // Email notifications
      const emailJobs = uniqueStudents.map(async (student) => {
        const html = renderEmailTemplate("courseUpdateEmail", {
          name: student.name || "Student",
          courseTitle: course.title,
          instructorName: instructor?.name || "EduPro Instructor",
          updateMessage,
          courseUrl: `${clientUrl}/student/my-learning`,
        });

        return sendEmail({
          to: student.email,
          subject: `Course Updated - ${course.title}`,
          html,
          text: `Hello ${student.name || "Student"}, your course "${course.title}" has been updated. Please check your learning dashboard for the latest updates.`,
        });
      });

      const emailResults = await Promise.allSettled(emailJobs);

      const successfulEmails = emailResults.filter(
        (result) =>
          result.status === "fulfilled" &&
          result.value?.success
      ).length;

      console.log(
        `Course update emails: ${successfulEmails}/${uniqueStudents.length}`
      );
    } catch (notificationError) {
      console.error(
        "Course Update Notification Error:",
        notificationError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: "Course updated successfully.",
      course,
    });
  } catch (error) {
    console.error("Update Course Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update course.",
      error: error.message,
    });
  }
};

// 6. UPDATE LESSON CONTENT
const updateLessonContent = async (req, res) => {
  try {
    const { id, lessonId } = req.params;

    const {
      videoUrl,
      notes,
      notesPdf,
      description,
      resources,
    } = req.body;

    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    if (!isCourseOwner(course, req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this course.",
      });
    }

    let lesson = course.lessons.id(lessonId);

    if (!lesson) {
      for (const module of course.modules) {
        lesson = module.lessons.id(lessonId);
        if (lesson) break;
      }
    }

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found.",
      });
    }

    if (videoUrl !== undefined) lesson.videoUrl = videoUrl;
    if (notes !== undefined) lesson.notes = notes;
    if (notesPdf !== undefined) lesson.notesPdf = notesPdf;
    if (description !== undefined) lesson.description = description;

    if (resources !== undefined) {
      lesson.resources = parseData(resources, []);
    }

    await course.save();

    return res.status(200).json({
      success: true,
      message: "Lesson content updated successfully.",
      lesson,
    });
  } catch (error) {
    console.error("Update Lesson Content Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update lesson content.",
      error: error.message,
    });
  }
};

// 7. DELETE COURSE
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    if (!isCourseOwner(course, req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this course.",
      });
    }

    await Course.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Course Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete course.",
      error: error.message,
    });
  }
};

module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  getMyCourses,
  updateCourse,
  updateLessonContent,
  deleteCourse,
};
