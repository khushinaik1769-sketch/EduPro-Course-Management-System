
const calculateProgress = (course, completedLessons = []) => {
  if (!course) {
    return 0;
  }

  // Get all lessons from the course
  let allLessons = [];

  if (course.lessons && course.lessons.length > 0) {
    allLessons = course.lessons;
  } else if (course.modules && course.modules.length > 0) {
    allLessons = course.modules.flatMap(
      (module) => module.lessons || []
    );
  }

  const totalLessons = allLessons.length;

  // Avoid division by zero
  if (totalLessons === 0) {
    return 0;
  }

  // Count completed lessons that belong to this course
  const lessonIds = new Set(
    allLessons.map((lesson) => lesson._id.toString())
  );

  const completedCount = new Set(
    completedLessons
      .map((id) => id.toString())
      .filter((id) => lessonIds.has(id))
  ).size;

  // Calculate percentage
  const progress = (completedCount / totalLessons) * 100;

  return Math.round(progress);
};

module.exports = calculateProgress;
