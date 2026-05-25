import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SidebarLayout from "../../layouts/SidebarLayout";
import AppIcon from "../../components/AppIcon";
import { COACH_APP_NAV } from "../../data/navConfig";
import { useAuth } from "../../context/AuthContext";
import useNotificationStream, { mergeNotificationList } from "../../hooks/useNotificationStream";
import { apiRequest } from "../../lib/api";
import { formatDateTime } from "../../lib/formatters";
import { emitNotificationRead } from "../../lib/notificationEvents";
import { COACH_ROUTES } from "../../router/paths";

export default function CoachNotificationsPage() {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadNotifications() {
      try {
        const response = await apiRequest("/api/notifications");
        if (!cancelled) {
          setNotifications(response.data || []);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadNotifications();

    return () => {
      cancelled = true;
    };
  }, []);

  useNotificationStream(token, (incomingNotification) => {
    setNotifications((current) => mergeNotificationList(current, incomingNotification));
  });

  async function markAsRead(id) {
    try {
      await apiRequest(`/api/notifications/${id}/read`, {
        method: "PATCH",
      });
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id ? { ...notification, isRead: true } : notification
        )
      );
      emitNotificationRead(id);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <SidebarLayout title="Notifications coach" navItems={COACH_APP_NAV} brandSubtitle="Espace coach">
      <div className="p-4 p-lg-5 bg-k-surface flex-grow-1">
        <div className="mb-4">
          <h1 className="h3 fw-bold text-k-primary mb-1">Notifications coach</h1>
          <p className="text-k-muted mb-0">Demandes de cours, statuts d'absence et messages recus en temps reel.</p>
        </div>
        {error ? <div className="alert alert-danger">{error}</div> : null}
        {loading ? <div className="text-k-muted mb-3">Chargement des notifications...</div> : null}
        <div className="list-group list-group-flush rounded-4 overflow-hidden shadow-ambient">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`list-group-item d-flex gap-3 py-4 border-0 border-bottom ${
                notification.isRead ? "bg-k-surface-lowest" : "bg-white"
              }`}
            >
              <div
                className={`rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${
                  notification.isRead ? "bg-k-surface-low" : "bg-primary bg-opacity-10"
                }`}
                style={{ width: 42, height: 42 }}
              >
                <AppIcon name="notifications" size={22} className="text-k-primary" />
              </div>
              <div className="flex-grow-1">
                <div className="d-flex justify-content-between gap-3">
                  <p className="mb-1 fw-medium">{notification.title}</p>
                  <span className="small text-k-muted">{formatDateTime(notification.createdAt)}</span>
                </div>
                <p className="small text-k-muted mb-2">{notification.content}</p>
                <div className="d-flex flex-wrap align-items-center gap-3">
                  <Link
                    to={COACH_ROUTES.NOTIFICATION_DETAIL.to(notification.id)}
                    className="small fw-bold text-k-primary text-decoration-none"
                  >
                    Voir le detail
                  </Link>
                  {!notification.isRead ? (
                    <button
                      type="button"
                      className="btn btn-link p-0 small fw-bold text-k-primary"
                      onClick={() => markAsRead(notification.id)}
                    >
                      Marquer comme lu
                    </button>
                  ) : (
                    <span className="small text-k-muted">Lu</span>
                  )}
                </div>
              </div>
            </div>
          ))}
          {!loading && notifications.length === 0 ? (
            <div className="list-group-item bg-k-surface-lowest text-k-muted">Aucune notification pour le moment.</div>
          ) : null}
        </div>
      </div>
    </SidebarLayout>
  );
}
