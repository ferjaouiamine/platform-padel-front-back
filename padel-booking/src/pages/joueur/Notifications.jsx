import { useEffect, useState } from "react";
import AppFrame from "../../components/AppFrame";
import { Link } from "react-router-dom";
import AppSidebar from "../../components/AppSidebar";
import AppIcon from "../../components/AppIcon";
import { PLAYER_CLUB_NAV } from "../../data/navConfig";
import { apiRequest } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import useNotificationStream, { mergeNotificationList } from "../../hooks/useNotificationStream";
import { formatDateTime } from "../../lib/formatters";
import { emitNotificationRead } from "../../lib/notificationEvents";
import { PLAYER_ROUTES } from "../../router/paths";

export default function NotificationsJoueurPage() {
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
      setNotifications((current) => current.map((notification) => (notification.id === id ? { ...notification, isRead: true } : notification)));
      emitNotificationRead(id);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function openNotification(id) {
    await markAsRead(id);
  }

  return (
    <AppFrame title="Notifications">
      <div className="d-flex flex-grow-1 overflow-hidden min-h-0">
        <AppSidebar navItems={PLAYER_CLUB_NAV} />
        <div className="overflow-auto flex-grow-1 bg-k-surface p-4">
          <div className="mx-auto" style={{ maxWidth: 640 }}>
            <h1 className="h3 fw-bold text-k-primary mb-4">Vos notifications</h1>
            {error ? <div className="alert alert-danger">{error}</div> : null}
            {loading ? <div className="text-k-muted">Chargement des notifications...</div> : null}
            {notifications.map((notification) => (
              <div key={notification.id} className="card border-0 shadow-ambient rounded-4 mb-3">
                <div className="card-body d-flex gap-3">
                  <span className={`rounded-circle p-2 align-self-start ${notification.isRead ? "bg-light" : "bg-primary bg-opacity-10"}`}>
                    <AppIcon name="notifications" size={22} className="text-k-primary" />
                  </span>
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between gap-3">
                      <h2 className="h6 fw-bold mb-1">{notification.title}</h2>
                      <span className="small text-k-muted">{formatDateTime(notification.createdAt)}</span>
                    </div>
                    <p className="small text-k-muted mb-2">{notification.content}</p>
                    <div className="d-flex gap-3">
                      <Link
                        to={PLAYER_ROUTES.NOTIFICATION_DETAIL.to(notification.id)}
                        className="small fw-bold text-k-secondary text-decoration-none"
                        onClick={() => openNotification(notification.id)}
                      >
                        Voir details
                      </Link>
                      {!notification.isRead ? (
                        <button type="button" className="btn btn-link p-0 small fw-bold text-k-primary" onClick={() => markAsRead(notification.id)}>
                          Marquer comme lu
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {!loading && notifications.length === 0 ? <div className="text-k-muted">Aucune notification pour le moment.</div> : null}
          </div>
        </div>
      </div>
    </AppFrame>
  );
}
