
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCheck,
  Trash2,
  RefreshCw,
  Filter,
  Bell,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import api from "../../services/api";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
    } catch (err) {
      console.error("Fetch Notifications Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Unread Count
  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  // Filter Notifications
  const filteredNotifications = useMemo(() => {
    if (filter === "unread") {
      return notifications.filter((item) => !item.isRead);
    }

    if (filter === "read") {
      return notifications.filter((item) => item.isRead);
    }

    return notifications;
  }, [notifications, filter]);

  // Mark Single Notification as Read
  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );
    } catch (err) {
      console.error("Mark As Read Error:", err);
      alert("Unable to mark notification as read.");
    }
  };

  // Mark All as Read
  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/mark-all-read");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );
    } catch (err) {
      console.error("Mark All Read Error:", err);
      alert("Unable to update notifications.");
    }
  };

  // Delete Single Notification
  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (err) {
      console.error("Delete Notification Error:", err);
      alert("Unable to delete notification.");
    }
  };

  // Clear All Notifications
  const clearAll = async () => {
    if (!window.confirm("Delete all notifications?")) return;

    try {
      await api.delete("/notifications/clear-all");
      setNotifications([]);
    } catch (err) {
      console.error("Clear Notifications Error:", err);
      alert("Unable to clear notifications.");
    }
  };

  // Notification Type Icons
  const getNotificationIcon = (type) => {
    switch (type) {
      case "welcome":
        return "👋";

      case "enrollment":
        return "📚";

      case "attendance":
        return "🗓️";

      case "new-course":
        return "🎓";

      case "course-update":
        return "🔄";

      case "reminder":
        return "⏰";

      default:
        return "🔔";
    }
  };

  return (
    <>
      <Navbar />

      <div className="dashboard-layout notifications-layout">
        <Sidebar />

        <main className="notifications-main">
          <div className="notification-page">

            {/* Header */}
            <div className="notification-header">
              <div>
                <span className="notification-eyebrow">
                  EDUPRO UPDATES
                </span>

                <h2>Notifications</h2>

                <p>
                  You have{" "}
                  <strong>{unreadCount}</strong>{" "}
                  unread notifications.
                </p>
              </div>

              <div className="notification-actions">
                <button
                  className="notification-button mark-all-button"
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                >
                  <CheckCheck size={16} />
                  Mark all as read
                </button>

                <button
                  className="notification-button clear-all-button"
                  onClick={clearAll}
                  disabled={notifications.length === 0}
                >
                  <Trash2 size={16} />
                  Clear all
                </button>

                <button
                  className="notification-button refresh-notification-button"
                  onClick={fetchNotifications}
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>
            </div>

            {/* Filter */}
            <div className="notification-filter-bar">
              <div className="notification-filter-label">
                <Filter size={17} />
                Filter:
              </div>

              {["all", "unread", "read"].map((item) => (
                <button
                  key={item}
                  className={`notification-filter ${
                    filter === item ? "active" : ""
                  }`}
                  onClick={() => setFilter(item)}
                >
                  {item.charAt(0).toUpperCase() +
                    item.slice(1)}

                  {item === "all" &&
                    ` (${notifications.length})`}

                  {item === "unread" &&
                    ` (${unreadCount})`}
                </button>
              ))}
            </div>

            {/* Notification List */}
            <section className="notification-list">
              {loading ? (
                <div className="notification-state">
                  <div className="notification-loader"></div>
                  <p>Loading notifications...</p>
                </div>
              ) : error ? (
                <div className="notification-state">
                  <h3>Unable to load notifications</h3>
                  <p>{error}</p>

                  <button
                    className="notification-button mark-all-button"
                    onClick={fetchNotifications}
                  >
                    Try Again
                  </button>
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="notification-state">
                  <div className="notification-empty-icon">
                    <Bell size={38} />
                  </div>

                  <h3>
                    {filter === "unread"
                      ? "No Unread Notifications"
                      : filter === "read"
                      ? "No Read Notifications"
                      : "No Notifications"}
                  </h3>

                  <p>
                    {filter === "all"
                      ? "You don't have any notifications right now."
                      : "There are no notifications in this category."}
                  </p>
                </div>
              ) : (
                filteredNotifications.map((notification) => (
                  <article
                    key={notification._id}
                    className={`notification-item ${
                      notification.isRead ? "read" : "unread"
                    }`}
                  >
                    {/* Notification Icon */}
                    <div className="notification-icon">
                      {getNotificationIcon(notification.type)}
                    </div>

                    {/* Notification Content */}
                    <div className="notification-content">
                      <div className="notification-title-row">
                        <h4>{notification.title}</h4>

                        {!notification.isRead && (
                          <span className="notification-badge">
                            NEW
                          </span>
                        )}
                      </div>

                      <p>{notification.message}</p>

                      {notification.course?.title && (
                        <p className="notification-course">
                          Course: {notification.course.title}
                        </p>
                      )}

                      {notification.sender?.name && (
                        <p className="notification-course">
                          From: {notification.sender.name}
                        </p>
                      )}

                      <small className="notification-time">
                        {notification.createdAt
                          ? new Date(
                              notification.createdAt
                            ).toLocaleString()
                          : ""}
                      </small>
                    </div>

                    {/* Notification Actions */}
                    <div className="notification-buttons">
                      {!notification.isRead && (
                        <button
                          className="notification-button mark-read-button"
                          onClick={() =>
                            markAsRead(notification._id)
                          }
                          title="Mark as read"
                        >
                          <Check size={15} />
                          Read
                        </button>
                      )}

                      <button
                        className="notification-button delete-button"
                        onClick={() =>
                          deleteNotification(notification._id)
                        }
                        title="Delete notification"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </article>
                ))
              )}
            </section>
          </div>
        </main>
      </div>
    </>
  );
};

export default Notifications;
