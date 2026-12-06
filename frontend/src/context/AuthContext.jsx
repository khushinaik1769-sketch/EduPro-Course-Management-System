
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Save authentication data
  const saveAuthData = (newToken, userData) => {
    if (!newToken || !userData) {
      throw new Error("Invalid authentication response.");
    }

    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(userData));

    setToken(newToken);
    setUser(userData);
  };

  // Clear authentication data
  const clearAuthData = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  }, []);

  // Handle unauthorized API response
  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuthData();
    };

    window.addEventListener(
      "auth:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "auth:unauthorized",
        handleUnauthorized
      );
    };
  }, [clearAuthData]);

  // Restore session when application starts
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");

      if (!savedToken || !savedUser) {
        clearAuthData();
        setLoading(false);
        return;
      }

      try {
        const parsedUser = JSON.parse(savedUser);

        if (!parsedUser?.id && !parsedUser?._id) {
          throw new Error("Invalid saved user.");
        }

        setToken(savedToken);
        setUser(parsedUser);

        const response = await api.get("/auth/me");

        const verifiedUser =
          response.data.user || response.data;

        const role = verifiedUser?.role?.toLowerCase();

        if (
          !verifiedUser ||
          !["student", "instructor", "admin"].includes(role) ||
          verifiedUser.isActive === false
        ) {
          throw new Error("Invalid or inactive user session.");
        }

        const normalizedUser = {
          ...verifiedUser,
          role,
        };

        localStorage.setItem(
          "user",
          JSON.stringify(normalizedUser)
        );

        setUser(normalizedUser);

      } catch (error) {
        console.error(
          "Session restoration failed:",
          error.message
        );

        clearAuthData();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [clearAuthData]);

  // Normal Email and Password Login
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email: email.trim().toLowerCase(),
      password,
    });

    const {
      token: newToken,
      user: userData,
    } = response.data;

    if (!newToken || !userData) {
      throw new Error("Invalid login response from server.");
    }

    const role = userData.role?.toLowerCase();

    if (
      !["student", "instructor", "admin"].includes(role)
    ) {
      throw new Error("Invalid user role.");
    }

    if (userData.isActive === false) {
      throw new Error("Your account is inactive.");
    }

    const normalizedUser = {
      ...userData,
      role,
    };

    saveAuthData(newToken, normalizedUser);

    return normalizedUser;
  };

  // Google Login
  const googleLogin = async (credential) => {
    if (!credential) {
      throw new Error("Google credential is missing.");
    }

    const response = await api.post("/auth/google", {
      credential,
    });

    const {
      token: newToken,
      user: userData,
    } = response.data;

    if (!newToken || !userData) {
      throw new Error(
        "Invalid Google login response from server."
      );
    }

    const role = userData.role?.toLowerCase();

    if (
      !["student", "instructor", "admin"].includes(role)
    ) {
      throw new Error("Invalid user role.");
    }

    if (userData.isActive === false) {
      throw new Error("Your account is inactive.");
    }

    const normalizedUser = {
      ...userData,
      role,
    };

    saveAuthData(newToken, normalizedUser);

    return normalizedUser;
  };

  // Register
  const register = async (formData) => {
    const { name, email, password, role } = formData;

    if (!["student", "instructor"].includes(role)) {
      throw new Error("Admin registration is not allowed.");
    }

    const response = await api.post("/auth/register", {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
    });

    return response.data;
  };

  // Update Profile
  const updateProfile = async (profileData) => {
    if (!user || !token) {
      throw new Error("Please login first.");
    }

    const response = await api.put("/auth/me", {
      name: profileData.name?.trim(),
      email: profileData.email?.trim().toLowerCase(),
    });

    const updatedUser =
      response.data.user || response.data;

    if (
      !updatedUser ||
      (!updatedUser.id && !updatedUser._id)
    ) {
      throw new Error("Invalid profile update response.");
    }

    const normalizedUser = {
      ...user,
      ...updatedUser,
      role: updatedUser.role?.toLowerCase() || user.role,
    };

    localStorage.setItem(
      "user",
      JSON.stringify(normalizedUser)
    );

    setUser(normalizedUser);

    return normalizedUser;
  };

  // Logout
  const logout = () => {
    clearAuthData();
  };

  // Authentication Context Values
  const value = {
    user,
    token,
    loading,

    isAuthenticated: Boolean(token && user),

    isAdmin: user?.role === "admin",
    isStudent: user?.role === "student",
    isInstructor: user?.role === "instructor",

    login,
    googleLogin,
    register,
    updateProfile,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom useAuth Hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};

export default AuthContext;
