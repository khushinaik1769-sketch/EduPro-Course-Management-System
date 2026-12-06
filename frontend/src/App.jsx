
import { Navigate, Route, Routes } from "react-router-dom";

// Authentication Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Protected Route
import ProtectedRoute from "./components/ProtectedRoute";

// Student Pages
import StudentDashboard from "./pages/student/StudentDashboard";
import AllCourses from "./pages/student/AllCourses";
import Payment from "./pages/student/Payment";
import MyLearning from "./pages/student/MyLearning";
import CourseLearning from "./pages/student/CourseLearning";
import CourseProgress from "./pages/student/CourseProgress";
import MyProgress from "./pages/student/MyProgress";
import Notifications from "./pages/student/Notifications";
import StudentProfile from "./pages/student/StudentProfile";
import MyAttendance from "./pages/student/MyAttendance";
import StudentQuizzes from "./pages/student/StudentQuizzes";
import StudentQuizAttempt from "./pages/student/StudentQuizAttempt";
import MyCertificates from "./pages/student/MyCertificates";

// Instructor Pages
import InstructorDashboard from "./pages/instructor/InstructorDashboard";
import CreateCourse from "./pages/instructor/CreateCourse";
import EditCourse from "./pages/instructor/EditCourse";
import MyCourses from "./pages/instructor/MyCourses";
import MarkAttendance from "./pages/instructor/MarkAttendance";
import InstructorStudents from "./pages/instructor/InstructorStudents";
import InstructorProfile from "./pages/instructor/InstructorProfile";

// Quiz Pages
import InstructorQuizzes from "./pages/instructor/InstructorQuizzes";
import CreateQuiz from "./pages/instructor/CreateQuiz";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import AdminCourses from "./pages/admin/AllCourses";
import AdminProfile from "./pages/admin/AdminProfile";

const App = () => {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* STUDENT ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
        <Route
          path="/student/dashboard"
          element={<StudentDashboard />}
        />

        <Route
          path="/student/courses"
          element={<AllCourses />}
        />

        {/* PAYMENT ROUTE */}
        <Route
          path="/student/payment/:courseId"
          element={<Payment />}
        />

        <Route
          path="/student/my-learning"
          element={<MyLearning />}
        />

        <Route
          path="/student/learn/:id"
          element={<CourseLearning />}
        />

        <Route
          path="/student/progress"
          element={<MyProgress />}
        />

        <Route
          path="/student/progress/:id"
          element={<CourseProgress />}
        />

        <Route
          path="/student/notifications"
          element={<Notifications role="student" />}
        />

        <Route
          path="/student/profile"
          element={<StudentProfile />}
        />

        <Route
          path="/student/attendance"
          element={<MyAttendance />}
        />

        {/* STUDENT QUIZZES */}
        <Route
          path="/student/quizzes"
          element={<StudentQuizzes />}
        />

        <Route
          path="/student/quizzes/:id/attempt"
          element={<StudentQuizAttempt />}
        />

        {/* STUDENT CERTIFICATES */}
        <Route
          path="/student/certificates"
          element={<MyCertificates />}
        />
      </Route>

      {/* INSTRUCTOR ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={["instructor"]} />}>
        <Route
          path="/instructor/dashboard"
          element={<InstructorDashboard />}
        />

        <Route
          path="/instructor/notifications"
          element={<Notifications role="instructor" />}
        />

        <Route
          path="/instructor/profile"
          element={<InstructorProfile />}
        />

        <Route
          path="/instructor/students"
          element={<InstructorStudents />}
        />

        <Route
          path="/instructor/create-course"
          element={<CreateCourse />}
        />

        <Route
          path="/instructor/attendance"
          element={<MarkAttendance />}
        />

        <Route
          path="/instructor/edit-course/:id"
          element={<EditCourse />}
        />

        <Route
          path="/instructor/my-courses"
          element={<MyCourses />}
        />

        {/* INSTRUCTOR QUIZZES */}
        <Route
          path="/instructor/quizzes"
          element={<InstructorQuizzes />}
        />

        <Route
          path="/instructor/quizzes/create"
          element={<CreateQuiz />}
        />
      </Route>

      {/* ADMIN ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin/users"
          element={<ManageUsers />}
        />

        <Route
          path="/admin/courses"
          element={<AdminCourses />}
        />

        <Route
          path="/admin/profile"
          element={<AdminProfile />}
        />
      </Route>

      {/* 404 PAGE */}
      <Route
        path="*"
        element={
          <div className="auth-loading">
            <h1>404</h1>
            <p>Page Not Found</p>
          </div>
        }
      />
    </Routes>
  );
};

export default App;
