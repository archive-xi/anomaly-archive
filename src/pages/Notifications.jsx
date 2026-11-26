
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  Trash2,
  CheckCheck,
  FileText,
  AlertCircle,
} from "lucide-react";

import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";

function Notifications() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    const notificationsQuery = query(
      collection(db, "users", user.uid, "notifications"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      notificationsQuery,
      (snapshot) => {
        const records = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setNotifications(records);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Notifications loading error:", err);
        setError("Unable to load notifications.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const formatDate = (value) => {
    if (!value?.toDate) return "Date unavailable";

    return value.toDate().toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const markAsRead = async (notification) => {
    if (notification.read) return;

    try {
      await updateDoc(
        doc(
          db,
          "users",
          user.uid,
          "notifications",
          notification.id
        ),
        { read: true }
      );
    } catch (err) {
      console.error("Mark notification as read failed:", err);
      setError("Unable to mark notification as read.");
    }
  };

  const openNotification = async (notification) => {
    await markAsRead(notification);

    if (notification.encounterId) {
      navigate(`/encounter/${notification.encounterId}`);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(
        (notification) => !notification.read
      );

      await Promise.all(
        unreadNotifications.map((notification) =>
          updateDoc(
            doc(
              db,
              "users",
              user.uid,
              "notifications",
              notification.id
            ),
            { read: true }
          )
        )
      );
    } catch (err) {
      console.error("Mark all as read failed:", err);
      setError("Unable to mark all notifications as read.");
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await deleteDoc(
        doc(
          db,
          "users",
          user.uid,
          "notifications",
          notificationId
        )
      );
    } catch (err) {
      console.error("Notification deletion failed:", err);
      setError("Unable to delete this notification.");
    }
  };

  return (
    <div className="notifications-page">
      <div className="notifications-heading">
        <div>
          <span className="eyebrow">
            ACCOUNT / NOTIFICATIONS
          </span>

          <h2>Notifications</h2>

          <p>
            Archive updates and decisions regarding your
            submitted encounter reports.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            className="notifications-mark-all"
            onClick={markAllAsRead}
          >
            <CheckCheck size={16} />
            Mark all as read
          </button>
        )}
      </div>

      <div className="notifications-summary">
        <Bell size={20} />

        <div>
          <strong>{unreadCount}</strong>
          <span>Unread notifications</span>
        </div>
      </div>

      {error && (
        <div className="notifications-alert">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <section className="notifications-list">
        {loading ? (
          <div className="notifications-empty">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="notifications-empty">
            <Bell size={36} />

            <h3>No notifications yet</h3>

            <p>
              Updates about your submitted encounters will
              appear here.
            </p>

            <Link to="/profile">View your profile</Link>
          </div>
        ) : (
          notifications.map((notification) => (
            <article
              key={notification.id}
              className={`notification-item ${
                notification.read ? "read" : "unread"
              }`}
            >
              <div className="notification-icon">
                {notification.type === "encounter_approved" ? (
                  <Check size={20} />
                ) : (
                  <FileText size={20} />
                )}
              </div>

              <button
                type="button"
                className="notification-content"
                onClick={() => openNotification(notification)}
              >
                <div className="notification-title-row">
                  <h3>{notification.title}</h3>

                  {!notification.read && (
                    <span className="notification-unread-dot" />
                  )}
                </div>

                <p>{notification.message}</p>

                <span className="notification-date">
                  {formatDate(notification.createdAt)}
                </span>
              </button>

              <div className="notification-actions">
                {!notification.read && (
                  <button
                    type="button"
                    title="Mark as read"
                    aria-label="Mark as read"
                    onClick={() => markAsRead(notification)}
                  >
                    <Check size={17} />
                  </button>
                )}

                <button
                  type="button"
                  title="Delete notification"
                  aria-label="Delete notification"
                  onClick={() =>
                    deleteNotification(notification.id)
                  }
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

export default Notifications;
