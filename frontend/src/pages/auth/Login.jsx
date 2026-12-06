
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  GraduationCap,
  Mail,
  Lock,
} from "lucide-react";

import { GoogleLogin } from "@react-oauth/google";
import useAuth from "../../hooks/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const { login, googleLogin } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirect according to user role
  const redirectUser = (loggedInUser) => {
    if (!loggedInUser) {
      throw new Error("Unable to retrieve user details.");
    }

    const role = loggedInUser.role?.toLowerCase();

    switch (role) {
      case "student":
        navigate("/student/dashboard", { replace: true });
        break;

      case "instructor":
        navigate("/instructor/dashboard", { replace: true });
        break;

      case "admin":
        navigate("/admin/dashboard", { replace: true });
        break;

      default:
        setError("Invalid user role. Please contact support.");
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Email and Password Login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const loggedInUser = await login(email, password);

      redirectUser(loggedInUser);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  // Google Login
  const handleGoogleSuccess = async (response) => {
    setError("");

    try {
      setLoading(true);

      if (!response.credential) {
        throw new Error("Google credential not received.");
      }

      const loggedInUser = await googleLogin(response.credential);

      redirectUser(loggedInUser);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Google login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <GraduationCap size={38} />
          <span>EduPro</span>
        </div>

        <div className="auth-welcome">
          <span className="auth-tag">WELCOME TO EDUPRO</span>

          <h1>
            Learn Today,
            <br />
            <span>Lead Tomorrow.</span>
          </h1>

          <p>
            Build your skills, explore new courses and
            achieve your learning goals with EduPro.
          </p>
        </div>

        <div className="auth-bottom-text">
          Your Learning Journey Starts Here.
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">

          <div className="auth-mobile-logo">
            <GraduationCap size={32} />
            <span>EduPro</span>
          </div>

          <span className="auth-tag">WELCOME BACK</span>

          <h2>Sign In</h2>

          <p className="auth-subtitle">
            Enter your details to access your account.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          {/* Email Password Login */}
          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label htmlFor="email">Email Address</label>

              <div className="auth-input-wrapper">
                <Mail size={19} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="password">Password</label>

              <div className="auth-input-wrapper">
                <Lock size={19} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <div className="auth-options">
              <label className="remember-label">
                <input type="checkbox" />
                Remember me
              </label>

              <Link to="/forgot-password">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          {/* Google Login Button */}
          <div className="google-login-container">
            <div className="google-divider">
              <span>OR</span>
            </div>

            <div className="google-button-wrapper">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => {
                  setError("Google login failed. Please try again.");
                }}
                text="continue_with"
                theme="outline"
                shape="rectangular"
                size="large"
              />
            </div>
          </div>

          <p className="auth-switch-text">
            Don't have an account?{" "}
            <Link to="/register">Create Account</Link>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Login;
