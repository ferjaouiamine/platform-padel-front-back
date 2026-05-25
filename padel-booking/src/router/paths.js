const buildPath = (basePath, segment) => `${basePath}/${segment}`;

const withId = (basePath) => ({
  path: `${basePath}/:id`,
  to(id = ":id") {
    return `${basePath}/${encodeURIComponent(String(id))}`;
  },
});

export const AUTH_ROUTES = {
  HOME: "/",
  LOGIN: "/connexion",
  REGISTER: "/inscription",
};

export const PLAYER_ROUTES = {
  BASE: "/joueur",
  PROFILE: buildPath("/joueur", "profil"),
  TERRAINS: buildPath("/joueur", "terrains"),
  COACHES: buildPath("/joueur", "coachs"),
  RESERVATIONS: buildPath("/joueur", "reservations"),
  MESSAGING: buildPath("/joueur", "messagerie"),
  NOTIFICATIONS: buildPath("/joueur", "notifications"),
  NOTIFICATION_DETAIL: withId(buildPath(buildPath("/joueur", "notifications"), "detail")),
  COACH_DETAIL: withId(buildPath("/joueur", "coachs")),
};

export const COACH_ROUTES = {
  BASE: "/coach",
  PROFILE: buildPath("/coach", "profil"),
  MESSAGING: buildPath("/coach", "messagerie"),
  NOTIFICATIONS: buildPath("/coach", "notifications"),
  NOTIFICATION_DETAIL: withId(buildPath(buildPath("/coach", "notifications"), "detail")),
  COURSES: buildPath("/coach", "cours"),
  RESERVATIONS: buildPath("/coach", "reservations"),
  ABSENCES: buildPath("/coach", "absences"),
};

export const ADMIN_ROUTES = {
  BASE: "/admin",
  DASHBOARD: buildPath("/admin", "dashboard"),
  RESERVATIONS: buildPath("/admin", "reservations"),
  TERRAINS: buildPath("/admin", "terrains"),
  TERRAINS_CREATE: buildPath(buildPath("/admin", "terrains"), "ajout"),
  COACHES: buildPath("/admin", "coachs"),
  COACHES_CREATE: buildPath(buildPath("/admin", "coachs"), "ajout"),
  COURSES: buildPath("/admin", "cours"),
  COURSE_DETAIL: buildPath(buildPath("/admin", "cours"), "detail"),
  ABSENCES: buildPath("/admin", "absences"),
  NOTIFICATIONS: buildPath("/admin", "notifications"),
  NOTIFICATION_DETAIL: withId(buildPath(buildPath("/admin", "notifications"), "detail")),
  STATS: buildPath("/admin", "stats"),
  PROFILE: buildPath("/admin", "profil"),
};

export const SUPER_ADMIN_ROUTES = {
  BASE: "/super-admin",
  DASHBOARD: buildPath("/super-admin", "dashboard"),
  ADMINS: buildPath("/super-admin", "admins"),
};

export const SECTION_DEFAULT_ROUTES = {
  auth: AUTH_ROUTES.LOGIN,
  player: PLAYER_ROUTES.TERRAINS,
  coach: COACH_ROUTES.PROFILE,
  admin: ADMIN_ROUTES.DASHBOARD,
  superAdmin: SUPER_ADMIN_ROUTES.DASHBOARD,
};

export function getDefaultRouteForRole(role) {
  if (role === "coach") {
    return SECTION_DEFAULT_ROUTES.coach;
  }
  if (role === "admin") {
    return SECTION_DEFAULT_ROUTES.admin;
  }
  if (role === "superadmin") {
    return SECTION_DEFAULT_ROUTES.superAdmin;
  }

  return SECTION_DEFAULT_ROUTES.player;
}

export const LEGACY_ROUTE_REDIRECTS = [
  { from: "/annuaire-coachs", to: PLAYER_ROUTES.COACHES },
  { from: "/mes-reservations", to: PLAYER_ROUTES.RESERVATIONS },
  { from: "/reserver-terrain", to: PLAYER_ROUTES.TERRAINS },
  { from: "/profil", to: PLAYER_ROUTES.PROFILE },
  { from: "/messagerie", to: PLAYER_ROUTES.MESSAGING },
  { from: "/notifications-joueur", to: PLAYER_ROUTES.NOTIFICATIONS },
  { from: "/joueur/dashboard", to: SECTION_DEFAULT_ROUTES.player },
  { from: "/coach/dashboard", to: SECTION_DEFAULT_ROUTES.coach },
  { from: "/coach/mes-reservations", to: COACH_ROUTES.RESERVATIONS },
  { from: "/dashboard", to: SECTION_DEFAULT_ROUTES.auth },
  { from: "/admin/admins", to: SUPER_ADMIN_ROUTES.ADMINS },
];
