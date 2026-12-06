
import { useEffect, useState } from "react";
import {
  Users,
  Search,
  UserCheck,
  UserX,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import api from "../../services/api";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users");
      const data = response.data.users || response.data;

      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch users error:", err);
      setError(
        err.response?.data?.message || "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleUserStatus = async (user) => {
    const currentStatus =
      user.isActive !== false && user.active !== false;

    const action = currentStatus ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(user._id);

      // Backend endpoint expected:
      // PATCH /api/admin/users/:id/status
      const response = await api.patch(
        `/admin/users/${user._id}/status`,
        { isActive: !currentStatus }
      );

      const updatedUser =
        response.data.user || response.data;

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item._id === user._id
            ? {
                ...item,
                ...updatedUser,
                isActive: updatedUser.isActive ?? !currentStatus,
              }
            : item
        )
      );
    } catch (err) {
      console.error("Update user status error:", err);
      alert(
        err.response?.data?.message ||
          "Unable to update user status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "all" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const isActive = (user) =>
    user.isActive !== false && user.active !== false;

  return (
    <div className="manage-users-layout">
      <Sidebar role="admin" />

      <div className="manage-users-main">
        <Navbar />

        <main className="manage-users-content">
          <div className="manage-users-heading">
            <div>
              <span className="manage-users-label">
                <ShieldCheck size={15} />
                ADMINISTRATION
              </span>

              <h1>Manage Users</h1>

              <p>
                View, search and manage all registered EduPro users.
              </p>
            </div>

            <button
              className="manage-users-refresh"
              onClick={fetchUsers}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          <div className="manage-users-summary">
            <div className="manage-users-summary-icon">
              <Users size={25} />
            </div>

            <div>
              <p>Total Registered Users</p>
              <h2>{loading ? "..." : users.length}</h2>
            </div>
          </div>

          <section className="manage-users-panel">
            <div className="manage-users-toolbar">
              <div className="manage-users-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="instructor">Instructors</option>
                <option value="admin">Admins</option>
              </select>
            </div>

            {error && (
              <div className="manage-users-error">
                {error}
                <button onClick={fetchUsers}>Try Again</button>
              </div>
            )}

            {loading ? (
              <div className="manage-users-empty">
                Loading users...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="manage-users-empty">
                No users found.
              </div>
            ) : (
              <div className="manage-users-table-wrapper">
                <table className="manage-users-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user._id}>
                        <td>
                          <div className="manage-user-info">
                            <div className="manage-user-avatar">
                              {user.name?.charAt(0).toUpperCase() || "U"}
                            </div>

                            <div>
                              <strong>{user.name || "Unknown User"}</strong>
                              <span>{user.email}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`manage-role-badge ${user.role}`}
                          >
                            {user.role || "user"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`manage-status-badge ${
                              isActive(user) ? "active" : "inactive"
                            }`}
                          >
                            {isActive(user) ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="manage-user-date">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString()
                            : "—"}
                        </td>

                        <td>
                          {user.role === "admin" ? (
                            <span className="manage-protected-label">
                              Protected
                            </span>
                          ) : (
                            <button
                              className={`manage-status-btn ${
                                isActive(user) ? "deactivate" : "activate"
                              }`}
                              onClick={() => toggleUserStatus(user)}
                              disabled={updatingId === user._id}
                            >
                              {isActive(user) ? (
                                <>
                                  <UserX size={15} />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <UserCheck size={15} />
                                  Activate
                                </>
                              )}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default ManageUsers;
