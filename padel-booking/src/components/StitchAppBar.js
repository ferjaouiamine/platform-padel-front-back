import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { img } from "../data/assets";
import useNotificationStream, { mergeNotificationList } from "../hooks/useNotificationStream";
import { apiRequest } from "../lib/api";
import { buildFullName, formatDateTime } from "../lib/formatters";
import { emitNotificationRead, subscribeToNotificationRead } from "../lib/notificationEvents";
import { AUTH_ROUTES } from "../router/paths";
import {
  getAppHomeRoute,
  getNotificationsApiPath,
  getNotificationDetailRoute,
  getNotificationsRoute,
  getProfileRoute,
  isNotificationEnabledArea,
} from "../utils/playerRoutes";
import AppIcon from "./AppIcon";
import ConfirmActionModal from "./ConfirmActionModal";

export default function StitchAppBar() {
  const navigate = useNavigate();
  const { logout, token, user } = useAuth();
  const { pathname } = useLocation();
  const notificationArea = isNotificationEnabledArea(pathname);
  const brandHome = getAppHomeRoute(pathname);
  const profileRoute = getProfileRoute(pathname);
  const notificationsRoute = getNotificationsRoute(pathname);
  const notificationsApiPath = getNotificationsApiPath(pathname);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showNotificationsMenu, setShowNotificationsMenu] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const settingsMenuRef = useRef(null);
  const notificationsMenuRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function loadNotifications() {
      if (!notificationArea || !token) {
        setNotifications([]);
        setUnreadCount(0);
        setNotificationsLoading(false);
        return;
      }

      setNotificationsLoading(true);

      try {
        const response = await apiRequest(notificationsApiPath);
        const nextNotifications = response.data || [];

        if (!cancelled) {
          setNotifications(nextNotifications);
          setUnreadCount(nextNotifications.filter((notification) => !notification.isRead).length);
        }
      } catch (error) {
        if (!cancelled) {
          setNotifications([]);
          setUnreadCount(0);
        }
      } finally {
        if (!cancelled) {
          setNotificationsLoading(false);
        }
      }
    }

    loadNotifications();

    return () => {
      cancelled = true;
    };
  }, [notificationArea, notificationsApiPath, pathname, token]);

  useNotificationStream(notificationArea ? token : "", (incomingNotification) => {
    setNotifications((current) => mergeNotificationList(current, incomingNotification));
  });

  useEffect(() => {
    setUnreadCount(notifications.filter((notification) => !notification.isRead).length);
  }, [notifications]);

  useEffect(() => {
    return subscribeToNotificationRead((notificationId) => {
      if (!notificationId) {
        return;
      }

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId ? { ...notification, isRead: true } : notification
        )
      );
    });
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (!settingsMenuRef.current?.contains(event.target)) {
        setShowSettingsMenu(false);
      }

      if (!notificationsMenuRef.current?.contains(event.target)) {
        setShowNotificationsMenu(false);
      }
    }

    if (showSettingsMenu || showNotificationsMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showNotificationsMenu, showSettingsMenu]);

  function handleLogout() {
    logout();
    setShowLogoutModal(false);
    setShowSettingsMenu(false);
    setShowNotificationsMenu(false);
    navigate(AUTH_ROUTES.HOME, { replace: true });
  }

  async function openNotificationDetail(notification) {
    if (!notification?.id) {
      return;
    }

    if (!notification.isRead) {
      try {
        await apiRequest(`/api/notifications/${notification.id}/read`, {
          method: "PATCH",
        });

        setNotifications((current) =>
          current.map((item) => (item.id === notification.id ? { ...item, isRead: true } : item))
        );
        setUnreadCount((current) => Math.max(0, current - 1));
        emitNotificationRead(notification.id);
      } catch (error) {
        // Continue to detail view even if marking as read fails.
      }
    }

    setShowNotificationsMenu(false);
    navigate(getNotificationDetailRoute(pathname, notification.id));
  }

  const hottestNotification = notifications[0] || null;
  const dropdownNotifications = notifications.slice(1, 6);
  const displayName = buildFullName(user);
  const notificationsButtonLabel =
    unreadCount > 0 ? `Notifications, ${unreadCount} non lues` : "Notifications";

  return (
    <>
      <header
        role="navigation"
        aria-label="Pilotage de l'application"
        className="navbar navbar-light bg-white border-bottom shadow-sm py-2 px-3 flex-shrink-0"
      >
        <div className="container-fluid d-flex align-items-center gap-2 gap-md-3">
          <Link className="navbar-brand mb-0 text-k-primary fw-bold font-headline d-flex align-items-center gap-2 flex-shrink-0" to={brandHome}>
            <div className="rounded-circle bg-k-surface-low d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
              <AppIcon name="brand" size={22} />
            </div>
            <span>Padel Booking</span>
          </Link>

          <div className="flex-grow-1" />

          {notificationArea && (
            <div className="d-flex align-items-center gap-2 flex-shrink-0">
              <div className="d-none d-md-flex align-items-center gap-3 rounded-pill bg-k-surface-low px-2 py-2">
                <img
                  src={user?.avatar || img.profilAvatar}
                  alt={displayName || "Utilisateur"}
                  width={38}
                  height={38}
                  className="rounded-circle object-fit-cover border border-white shadow-sm flex-shrink-0"
                />
                <div className="pe-2">
                  <div className="small fw-bold text-k-primary lh-sm">{displayName || "Utilisateur connecte"}</div>
                  <div className="text-k-muted" style={{ fontSize: "0.7rem", lineHeight: 1.1 }}>
                    {user?.roleLabel || "Espace utilisateur"}
                  </div>
                </div>
              </div>

              <div className="position-relative" ref={settingsMenuRef}>
                <button
                  type="button"
                  className="btn btn-link text-k-primary p-2 rounded-circle d-inline-flex align-items-center justify-content-center"
                  aria-label="Parametres"
                  title="Parametres"
                  onClick={() => {
                    setShowNotificationsMenu(false);
                    setShowSettingsMenu((current) => !current);
                  }}
                  style={{ width: 46, height: 46 }}
                >
                  <AppIcon name="settings" size={26} />
                </button>
                {showSettingsMenu ? (
                  <div
                    className="position-absolute end-0 mt-2 bg-white border rounded-4 shadow-sm overflow-hidden"
                    style={{ minWidth: 190, zIndex: 1200 }}
                  >
                    <Link
                      to={profileRoute}
                      className="d-flex align-items-center gap-2 px-3 py-3 text-decoration-none text-k-primary border-bottom"
                      onClick={() => setShowSettingsMenu(false)}
                    >
                      <AppIcon name="person" size={20} />
                      <span className="small fw-semibold">Profil</span>
                    </Link>
                    <button
                      type="button"
                      className="btn btn-link w-100 text-start d-flex align-items-center gap-2 px-3 py-3 text-danger text-decoration-none"
                      onClick={() => {
                        setShowSettingsMenu(false);
                        setShowLogoutModal(true);
                      }}
                    >
                      <AppIcon name="logout" size={20} />
                      <span className="small fw-semibold">Deconnexion</span>
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="position-relative" ref={notificationsMenuRef}>
                <button
                  type="button"
                  className="btn btn-link text-k-primary p-2 rounded-circle position-relative d-inline-flex align-items-center justify-content-center"
                  aria-label={notificationsButtonLabel}
                  title={notificationsButtonLabel}
                  style={{ width: 46, height: 46 }}
                  onClick={() => {
                    setShowSettingsMenu(false);
                    setShowNotificationsMenu((current) => !current);
                  }}
                >
                  <AppIcon name="notifications" size={26} />
                  {unreadCount > 0 ? (
                    <span
                      className="position-absolute top-0 end-0 d-inline-flex align-items-center justify-content-center rounded-circle bg-danger text-white border border-white fw-bold"
                      style={{ minWidth: 22, height: 22, fontSize: "0.72rem", transform: "translate(20%, -12%)" }}
                    >
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  ) : null}
                </button>

                {showNotificationsMenu ? (
                  <div
                    className="position-absolute end-0 mt-2 bg-white border rounded-4 shadow-sm overflow-hidden"
                    style={{ width: 360, maxWidth: "calc(100vw - 2rem)", zIndex: 1200 }}
                  >
                    <div className="px-3 py-3 border-bottom bg-k-surface-low">
                      <div className="d-flex align-items-center justify-content-between gap-3">
                        <div>
                          <div className="fw-bold text-k-primary">Notifications</div>
                          <div className="small text-k-muted">Les plus recentes</div>
                        </div>
                        <Link
                          to={notificationsRoute}
                          className="small fw-bold text-k-secondary text-decoration-none"
                          onClick={() => setShowNotificationsMenu(false)}
                        >
                          Voir tout
                        </Link>
                      </div>
                    </div>

                    {notificationsLoading ? <div className="px-3 py-4 small text-k-muted">Chargement...</div> : null}

                    {!notificationsLoading && hottestNotification ? (
                      <button
                        type="button"
                        className="btn btn-link w-100 text-start text-decoration-none px-3 py-3 border-bottom bg-primary bg-opacity-10"
                        onClick={() => openNotificationDetail(hottestNotification)}
                      >
                        <div className="d-flex align-items-start gap-3">
                          <div className="rounded-circle bg-white d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 42, height: 42 }}>
                            <AppIcon name="notifications" size={22} className="text-k-primary" />
                          </div>
                          <div className="min-w-0">
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <span className="badge rounded-pill bg-danger text-white">Hot</span>
                              <span className="small text-k-muted">{formatDateTime(hottestNotification.createdAt)}</span>
                            </div>
                            <div className="fw-bold text-k-primary text-truncate">{hottestNotification.title}</div>
                            <div className="small text-k-muted">
                              {String(hottestNotification.content || "").slice(0, 90)}
                              {String(hottestNotification.content || "").length > 90 ? "..." : ""}
                            </div>
                          </div>
                        </div>
                      </button>
                    ) : null}

                    {!notificationsLoading && dropdownNotifications.length > 0 ? (
                      <div className="py-1">
                        {dropdownNotifications.map((notification) => (
                          <button
                            key={notification.id}
                            type="button"
                            className="btn btn-link w-100 text-start text-decoration-none px-3 py-3"
                            onClick={() => openNotificationDetail(notification)}
                          >
                            <div className="d-flex align-items-start gap-3">
                              <div
                                className={`rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${
                                  notification.isRead ? "bg-k-surface-low" : "bg-primary bg-opacity-10"
                                }`}
                                style={{ width: 38, height: 38 }}
                              >
                                <AppIcon name="notifications" size={20} className="text-k-primary" />
                              </div>
                              <div className="min-w-0">
                                <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                                  <div className="fw-semibold text-k-primary text-truncate">{notification.title}</div>
                                  {!notification.isRead ? <span className="badge rounded-pill bg-k-primary text-white">New</span> : null}
                                </div>
                                <div className="small text-k-muted text-truncate">{notification.content}</div>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {!notificationsLoading && notifications.length === 0 ? (
                      <div className="px-3 py-4 small text-k-muted">Aucune notification pour le moment.</div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </header>

      {showLogoutModal ? (
        <ConfirmActionModal
          title="Se deconnecter"
          description="Voulez-vous vraiment fermer cette session et revenir a la page d'accueil publique ?"
          confirmLabel="Oui, se deconnecter"
          cancelLabel="Non, rester ici"
          onCancel={() => setShowLogoutModal(false)}
          onConfirm={handleLogout}
        />
      ) : null}
    </>
  );
}
