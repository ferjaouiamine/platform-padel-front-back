import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import SidebarLayout from "../../layouts/SidebarLayout";
import AppIcon from "../../components/AppIcon";
import { COACH_APP_NAV } from "../../data/navConfig";
import { apiRequest } from "../../lib/api";
import { formatDateTime } from "../../lib/formatters";
import { emitNotificationRead } from "../../lib/notificationEvents";
import { COACH_ROUTES } from "../../router/paths";

export default function CoachNotificationDetailPage() {
  const { id } = useParams();
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadNotification() {
      try {
        const response = await apiRequest("/api/notifications");
        const foundNotification = (response.data || []).find((item) => item.id === id);

        if (!foundNotification) {
          throw new Error("Notification introuvable.");
        }

        if (!foundNotification.isRead) {
          try {
            await apiRequest(`/api/notifications/${id}/read`, {
              method: "PATCH",
            });
            foundNotification.isRead = true;
            emitNotificationRead(id);
          } catch (requestError) {
            // Continue to detail view even if marking as read fails.
          }
        }

        if (!cancelled) {
          setNotification(foundNotification);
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

    loadNotification();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <SidebarLayout title="Detail notification coach" navItems={COACH_APP_NAV} brandSubtitle="Espace coach">
      <div className="p-4 p-lg-5 bg-k-surface flex-grow-1">
        <div className="mx-auto" style={{ maxWidth: 980 }}>
          <div className="d-flex align-items-center justify-content-between gap-3 mb-4">
            <div>
              <h1 className="h2 fw-bold text-k-primary mb-2">Detail de la notification</h1>
              <p className="text-k-muted mb-0">Consultez le contenu complet de votre alerte coach.</p>
            </div>
            <Link to={COACH_ROUTES.NOTIFICATIONS} className="btn btn-outline-primary rounded-pill px-4">
              Retour
            </Link>
          </div>

          {error ? <div className="alert alert-danger">{error}</div> : null}
          {loading ? <div className="text-k-muted">Chargement de la notification...</div> : null}

          {!loading && notification ? (
            <div className="card border-0 shadow-ambient rounded-4 overflow-hidden">
              <div className="card-body p-4 p-md-5 p-xl-6" style={{ minHeight: 420 }}>
                <div className="d-flex align-items-start gap-4 mb-4 mb-lg-5">
                  <div
                    className={`rounded-circle d-flex align-items-center justify-content-center ${
                      notification.isRead ? "bg-k-surface-low" : "bg-primary bg-opacity-10"
                    }`}
                    style={{ width: 72, height: 72 }}
                  >
                    <AppIcon name="notifications" size={34} className="text-k-primary" />
                  </div>
                  <div className="flex-grow-1">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                      <span className={`badge rounded-pill ${notification.isRead ? "bg-light text-dark" : "bg-danger-subtle text-danger"}`}>
                        {notification.isRead ? "Lue" : "Nouvelle"}
                      </span>
                      <span className="small text-k-muted">{formatDateTime(notification.createdAt)}</span>
                    </div>
                    <h2 className="h3 fw-bold text-k-primary mb-0">{notification.title}</h2>
                  </div>
                </div>

                <div className="rounded-4 bg-k-surface-low p-4 p-md-5 mb-4 mb-lg-5 d-flex align-items-start" style={{ minHeight: 160 }}>
                  <p className="mb-0 text-k-primary lh-lg fs-5">{notification.content}</p>
                </div>

                <div className="d-flex flex-wrap gap-3">
                  {notification.link ? (
                    <Link to={notification.link} className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4">
                      Ouvrir le lien associe
                    </Link>
                  ) : null}
                  <Link to={COACH_ROUTES.NOTIFICATIONS} className="btn btn-light rounded-pill px-4">
                    Toutes les notifications
                  </Link>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </SidebarLayout>
  );
}
