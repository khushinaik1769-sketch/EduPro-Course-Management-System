
const roleMiddleware = (requiredRole) => {
  return (req, res, next) => {
    try {
      // Check authentication
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required. Please login first.",
        });
      }

      // Validate required role
      if (!requiredRole || typeof requiredRole !== "string") {
        return res.status(500).json({
          success: false,
          message: "Invalid role configuration.",
        });
      }

      // Normalize roles
      const userRole = req.user.role?.toLowerCase();
      const allowedRole = requiredRole.toLowerCase();

      // Check user permission
      if (userRole !== allowedRole) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Only ${allowedRole} can access this resource.`,
        });
      }

      // Permission granted
      next();

    } catch (error) {
      console.error("Role Middleware Error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Role verification failed.",
      });
    }
  };
};

module.exports = roleMiddleware;
