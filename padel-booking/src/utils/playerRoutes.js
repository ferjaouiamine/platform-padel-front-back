import {
  ADMIN_ROUTES,
  AUTH_ROUTES,
  COACH_ROUTES,
  PLAYER_ROUTES,
  SECTION_DEFAULT_ROUTES,
  SUPER_ADMIN_ROUTES,
} from "../router/paths";

const isInSection = (pathname, basePath) => pathname === basePath || pathname.startsWith(`${basePath}/`);

export function isPlayerAppArea(pathname) {
  return isInSection(pathname, PLAYER_ROUTES.BASE);
}

export function isCoachAppArea(pathname) {
  return isInSection(pathname, COACH_ROUTES.BASE);
}

export function isAdminAppArea(pathname) {
  return isInSection(pathname, ADMIN_ROUTES.BASE);
}

export function isNotificationEnabledArea(pathname) {
  return isPlayerAppArea(pathname) || isCoachAppArea(pathname) || isAdminAppArea(pathname);
}

export function getAppHomeRoute(pathname) {
  if (isInSection(pathname, SUPER_ADMIN_ROUTES.BASE)) {
    return SECTION_DEFAULT_ROUTES.superAdmin;
  }
  if (isInSection(pathname, ADMIN_ROUTES.BASE)) {
    return SECTION_DEFAULT_ROUTES.admin;
  }
  if (isInSection(pathname, COACH_ROUTES.BASE)) {
    return SECTION_DEFAULT_ROUTES.coach;
  }
  if (isInSection(pathname, PLAYER_ROUTES.BASE)) {
    return SECTION_DEFAULT_ROUTES.player;
  }

  return AUTH_ROUTES.LOGIN;
}

export function getProfileRoute(pathname) {
  if (isInSection(pathname, SUPER_ADMIN_ROUTES.BASE)) {
    return ADMIN_ROUTES.PROFILE;
  }
  if (isInSection(pathname, ADMIN_ROUTES.BASE)) {
    return ADMIN_ROUTES.PROFILE;
  }
  if (isInSection(pathname, COACH_ROUTES.BASE)) {
    return COACH_ROUTES.PROFILE;
  }
  if (isInSection(pathname, PLAYER_ROUTES.BASE)) {
    return PLAYER_ROUTES.PROFILE;
  }

  return AUTH_ROUTES.LOGIN;
}

export function getNotificationsRoute(pathname) {
  if (isInSection(pathname, ADMIN_ROUTES.BASE)) {
    return ADMIN_ROUTES.NOTIFICATIONS;
  }
  if (isInSection(pathname, COACH_ROUTES.BASE)) {
    return COACH_ROUTES.NOTIFICATIONS;
  }
  if (isInSection(pathname, PLAYER_ROUTES.BASE)) {
    return PLAYER_ROUTES.NOTIFICATIONS;
  }

  return AUTH_ROUTES.LOGIN;
}

export function getNotificationDetailRoute(pathname, id) {
  if (isInSection(pathname, ADMIN_ROUTES.BASE)) {
    return ADMIN_ROUTES.NOTIFICATION_DETAIL.to(id);
  }
  if (isInSection(pathname, COACH_ROUTES.BASE)) {
    return COACH_ROUTES.NOTIFICATION_DETAIL.to(id);
  }
  if (isInSection(pathname, PLAYER_ROUTES.BASE)) {
    return PLAYER_ROUTES.NOTIFICATION_DETAIL.to(id);
  }

  return AUTH_ROUTES.LOGIN;
}

export function getNotificationsApiPath(pathname) {
  if (isInSection(pathname, ADMIN_ROUTES.BASE)) {
    return "/api/notifications?scope=me";
  }

  return "/api/notifications";
}
