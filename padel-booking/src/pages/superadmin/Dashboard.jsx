import { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { SUPER_NAV } from "../../data/navConfig";
import { apiRequest } from "../../lib/api";

export default function SuperAdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const response = await apiRequest("/api/dashboard/super-admin");
        if (!cancelled) {
          setDashboard(response.data);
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

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const cards = dashboard?.cards || {};

  return (
    <AdminLayout title="Dashboard super admin" navItems={SUPER_NAV}>
      <header className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h2 className="h2 fw-bold text-k-primary tracking-tight-k mb-1">Tableau de bord</h2>
          <p className="text-k-muted mb-0">Apercu global de la plateforme et des comptes administrateurs.</p>
        </div>
      </header>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {loading ? <div className="text-k-muted">Chargement du dashboard...</div> : null}
      <div className="row g-4 mb-4">
        {[
          ["Total Admins", cards.admins || 0, "admin_panel_settings"],
          ["Coachs", cards.coaches || 0, "sports_tennis"],
          ["Joueurs actifs", cards.players || 0, "groups"],
          ["Reservations", cards.reservations || 0, "event_available"],
          ["Occupation", `${cards.occupancyRate || 0}%`, "monitoring"],
        ].map(([label, value, icon]) => (
          <div key={label} className="col-sm-6 col-xl-4">
            <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
              <div className="p-3 rounded-4 bg-k-surface-low text-k-primary mb-3">
                <span className="material-symbols-outlined">{icon}</span>
              </div>
              <p className="small text-k-muted fw-semibold mb-1">{label}</p>
              <p className="h2 fw-bold text-k-primary mb-0">{value}</p>
            </div>
          </div>
        ))}
      </div>
      <section className="card border-0 shadow-ambient rounded-4 p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="h6 fw-bold text-k-primary mb-1">Activite des 12 derniers jours</h3>
            <p className="small text-k-muted mb-0">Flux des reservations consolidees de toute la plateforme.</p>
          </div>
        </div>
        <div className="d-flex align-items-end gap-2 px-1" style={{ height: 220 }}>
          {(dashboard?.activitySeries || []).map((entry) => (
            <div key={entry.label} className="flex-fill d-flex flex-column align-items-center h-100 justify-content-end">
              <div
                className="w-100 rounded-top-pill bg-light position-relative"
                style={{ height: `${Math.max(entry.value * 14, 14)}px`, minHeight: 14 }}
              >
                <div className="position-absolute bottom-0 w-100 rounded-top-pill kinetic-gradient" style={{ height: "100%" }} />
              </div>
              <span className="small text-k-muted fw-bold mt-2">{entry.label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="card border-0 shadow-ambient rounded-4 overflow-hidden">
        <div className="p-4 border-bottom border-light d-flex justify-content-between align-items-center">
          <h4 className="h6 fw-bold text-k-primary mb-0">Dernieres inscriptions</h4>
        </div>
        <div className="table-responsive">
          <table className="table table-borderless align-middle mb-0">
            <thead className="bg-k-surface-low small text-uppercase text-k-muted fw-bold">
              <tr>
                <th className="px-4 py-3">Utilisateur</th>
                <th className="py-3">Role</th>
                <th className="py-3">Club</th>
                <th className="py-3">Statut</th>
              </tr>
            </thead>
            <tbody>
              {(dashboard?.recentUsers || []).map((user) => (
                <tr key={user.id} className="border-top border-light">
                  <td className="px-4 py-3 fw-bold small">{user.fullName}</td>
                  <td>
                    <span className="badge bg-k-surface-low text-k-primary rounded-pill">{user.roleLabel}</span>
                  </td>
                  <td className="small text-k-muted">{user.club || "-"}</td>
                  <td>
                    <span className="badge bg-success bg-opacity-10 text-success rounded-pill">{user.statut === "active" ? "Actif" : user.statut}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
}
