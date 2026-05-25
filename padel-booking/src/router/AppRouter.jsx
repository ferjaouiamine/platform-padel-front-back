import { Navigate, Route, Routes, useParams } from "react-router-dom";
import AccueilPublicPage from "../pages/AccueilPublicPage.jsx";
import ConnexionPage from "../pages/ConnexionPage.jsx";
import InscriptionPage from "../pages/InscriptionPage.jsx";
import CoachsPage from "../pages/joueur/Coachs.jsx";
import CoachDetailPage from "../pages/joueur/CoachDetailPage.jsx";
import ReservationsPage from "../pages/joueur/Reservations.jsx";
import TerrainsPage from "../pages/joueur/Terrains.jsx";
import ProfilPage from "../pages/joueur/Profil.jsx";
import MessageriePage from "../pages/joueur/Messagerie.jsx";
import NotificationsPage from "../pages/joueur/Notifications.jsx";
import NotificationDetailPage from "../pages/joueur/NotificationDetail.jsx";
import CoachProfilPage from "../pages/coach/Profil.jsx";
import CoachMessageriePage from "../pages/coach/Messagerie.jsx";
import CoachCoursPage from "../pages/coach/MesCours.jsx";
import CoachMesReservationsPage from "../pages/coach/MesReservations.jsx";
import CoachDemandesAbsencePage from "../pages/coach/DemandesAbsence.jsx";
import CoachNotificationsPage from "../pages/coach/Notifications.jsx";
import CoachNotificationDetailPage from "../pages/coach/NotificationDetail.jsx";
import DashboardAdminPage from "../pages/admin/Dashboard.jsx";
import ReservationsAdminPage from "../pages/admin/Reservations.jsx";
import TerrainsAdminPage from "../pages/admin/Terrains.jsx";
import TerrainAjoutAdminPage from "../pages/admin/TerrainAjoutAdminPage.jsx";
import CoachsAdminPage from "../pages/admin/Coachs.jsx";
import CoachAjoutAdminPage from "../pages/admin/CoachAjoutAdminPage.jsx";
import CoursAdminPage from "../pages/admin/CoursAdminPage.jsx";
import CoursDetailAdminPage from "../pages/admin/CoursDetailAdminPage.jsx";
import AdminProfilPage from "../pages/admin/Profil.jsx";
import AbsencesAdminPage from "../pages/admin/AbsencesAdminPage.jsx";
import NotificationsAdminPage from "../pages/admin/NotificationsAdminPage.jsx";
import NotificationDetailAdminPage from "../pages/admin/NotificationDetail.jsx";
import StatsAdminPage from "../pages/admin/StatsAdminPage.jsx";
import AdminsPage from "../pages/superadmin/GestionAdmins.jsx";
import SuperAdminDashboardPage from "../pages/superadmin/Dashboard.jsx";
import { PublicOnly, RequireAuth } from "./guards";
import { AUTH_ROUTES, LEGACY_ROUTE_REDIRECTS, PLAYER_ROUTES, SECTION_DEFAULT_ROUTES } from "./paths";

function RedirectTo({ to }) {
  return <Navigate to={to} replace />;
}

function LegacyCoachDetailRedirect() {
  const { id } = useParams();
  return <Navigate to={PLAYER_ROUTES.COACH_DETAIL.to(id)} replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicOnly />}>
        <Route path={AUTH_ROUTES.HOME} element={<AccueilPublicPage />} />
        <Route path="AccueilPublicPage.jsx" element={<AccueilPublicPage />} />
        <Route path="connexion" element={<ConnexionPage />} />
        <Route path="inscription" element={<InscriptionPage />} />
      </Route>

      <Route path="joueur" element={<RequireAuth allowedRoles={["joueur"]} />}>
        <Route index element={<RedirectTo to={SECTION_DEFAULT_ROUTES.player} />} />
        <Route path="profil" element={<ProfilPage />} />
        <Route path="terrains" element={<TerrainsPage />} />
        <Route path="coachs" element={<CoachsPage />} />
        <Route path="coachs/:id" element={<CoachDetailPage />} />
        <Route path="reservations" element={<ReservationsPage />} />
        <Route path="messagerie" element={<MessageriePage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="notifications/detail/:id" element={<NotificationDetailPage />} />
      </Route>

      <Route path="coach" element={<RequireAuth allowedRoles={["coach"]} />}>
        <Route index element={<RedirectTo to={SECTION_DEFAULT_ROUTES.coach} />} />
        <Route path="profil" element={<CoachProfilPage />} />
        <Route path="messagerie" element={<CoachMessageriePage />} />
        <Route path="notifications" element={<CoachNotificationsPage />} />
        <Route path="notifications/detail/:id" element={<CoachNotificationDetailPage />} />
        <Route path="cours" element={<CoachCoursPage />} />
        <Route path="reservations" element={<CoachMesReservationsPage />} />
        <Route path="absences" element={<CoachDemandesAbsencePage />} />
      </Route>

      <Route path="admin" element={<RequireAuth allowedRoles={["admin", "superadmin"]} />}>
        <Route index element={<RedirectTo to={SECTION_DEFAULT_ROUTES.admin} />} />
        <Route path="dashboard" element={<DashboardAdminPage />} />
        <Route path="reservations" element={<ReservationsAdminPage />} />
        <Route path="terrains" element={<TerrainsAdminPage />} />
        <Route path="terrains/ajout" element={<TerrainAjoutAdminPage />} />
        <Route path="coachs" element={<CoachsAdminPage />} />
        <Route path="coachs/ajout" element={<CoachAjoutAdminPage />} />
        <Route path="cours" element={<CoursAdminPage />} />
        <Route path="cours/detail" element={<CoursDetailAdminPage />} />
        <Route path="profil" element={<AdminProfilPage />} />
        <Route path="absences" element={<AbsencesAdminPage />} />
        <Route path="notifications" element={<NotificationsAdminPage />} />
        <Route path="notifications/detail/:id" element={<NotificationDetailAdminPage />} />
        <Route path="stats" element={<StatsAdminPage />} />
      </Route>

      <Route path="super-admin" element={<RequireAuth allowedRoles={["superadmin"]} />}>
        <Route index element={<RedirectTo to={SECTION_DEFAULT_ROUTES.superAdmin} />} />
        <Route path="dashboard" element={<SuperAdminDashboardPage />} />
        <Route path="admins" element={<AdminsPage />} />
      </Route>

      {LEGACY_ROUTE_REDIRECTS.map(({ from, to }) => (
        <Route key={from} path={from} element={<RedirectTo to={to} />} />
      ))}
      <Route path="/coach/:id" element={<LegacyCoachDetailRedirect />} />

      <Route path="*" element={<RedirectTo to={AUTH_ROUTES.HOME} />} />
    </Routes>
  );
}
