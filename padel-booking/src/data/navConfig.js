import { ADMIN_ROUTES, COACH_ROUTES, PLAYER_ROUTES, SUPER_ADMIN_ROUTES } from "../router/paths";

/** Sidebar navigation for layouts */
export const ADMIN_NAV = [
  { to: ADMIN_ROUTES.DASHBOARD, icon: "dashboard", label: "Dashboard" },
  { to: ADMIN_ROUTES.RESERVATIONS, icon: "event_available", label: "Reservations" },
  { to: ADMIN_ROUTES.TERRAINS, icon: "sports_tennis", label: "Terrains" },
  { to: ADMIN_ROUTES.COACHES, icon: "groups", label: "Coachs" },
  { to: ADMIN_ROUTES.COURSES, icon: "school", label: "Cours" },
  { to: ADMIN_ROUTES.ABSENCES, icon: "event_busy", label: "Demandes d'absence" },
];

export const SUPER_NAV = [
  { to: SUPER_ADMIN_ROUTES.DASHBOARD, icon: "dashboard", label: "Dashboard" },
  { to: SUPER_ADMIN_ROUTES.ADMINS, icon: "admin_panel_settings", label: "Admins" },
  { to: ADMIN_ROUTES.RESERVATIONS, icon: "event_available", label: "Reservations" },
];

export const COACH_PORTAL_NAV = [
  { to: COACH_ROUTES.COURSES, icon: "sports_tennis", label: "Mes cours" },
  { to: COACH_ROUTES.RESERVATIONS, icon: "event_available", label: "Mes reservations" },
  { to: COACH_ROUTES.MESSAGING, icon: "chat", label: "Messagerie" },
  { to: COACH_ROUTES.ABSENCES, icon: "event_busy", label: "Demandes d'absence" },
];

export const PLAYER_CLUB_NAV = [
  { to: PLAYER_ROUTES.TERRAINS, icon: "sports_tennis", label: "Terrains" },
  { to: PLAYER_ROUTES.COACHES, icon: "sports", label: "Coachs" },
  { to: PLAYER_ROUTES.RESERVATIONS, icon: "event_available", label: "Mes reservations" },
];

export const BOOKING_AREA_NAV = PLAYER_CLUB_NAV;

export const MESSENGER_NAV = PLAYER_CLUB_NAV;

export const COACH_APP_NAV = [
  { to: COACH_ROUTES.COURSES, icon: "sports_tennis", label: "Mes cours" },
  { to: COACH_ROUTES.RESERVATIONS, icon: "event_available", label: "Reservations" },
  { to: COACH_ROUTES.MESSAGING, icon: "chat", label: "Messagerie" },
  { to: COACH_ROUTES.ABSENCES, icon: "event_busy", label: "Demandes d'absence" },
];
