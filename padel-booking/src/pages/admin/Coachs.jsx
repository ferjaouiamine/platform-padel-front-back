import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import AppIcon from "../../components/AppIcon";
import ConfirmActionModal from "../../components/ConfirmActionModal";
import { img } from "../../data/assets";
import { apiRequest } from "../../lib/api";
import { buildFullName, formatCurrency } from "../../lib/formatters";
import { ADMIN_ROUTES } from "../../router/paths";

export default function CoachsAdminPage() {
  const [coaches, setCoaches] = useState([]);
  const [coachToDelete, setCoachToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCoaches() {
      try {
        const response = await apiRequest("/api/users?role=coach");
        if (!cancelled) {
          setCoaches(response.data || []);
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

    loadCoaches();

    return () => {
      cancelled = true;
    };
  }, []);

  async function deleteCoach(coachId) {
    try {
      await apiRequest(`/api/users/${coachId}`, {
        method: "DELETE",
      });
      setCoaches((current) => current.filter((coach) => coach.id !== coachId));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <AdminLayout title="Gestion des coachs">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h2 fw-bold text-k-primary mb-1">Gestion des coachs</h1>
          <p className="text-k-muted mb-0">Profils, certifications et disponibilites.</p>
        </div>
        <Link to={ADMIN_ROUTES.COACHES_CREATE} className="btn btn-kinetic kinetic-gradient text-white rounded-pill text-decoration-none px-4">
          + Ajouter
        </Link>
      </div>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {loading ? <div className="text-k-muted">Chargement des coachs...</div> : null}
      <div className="card border-0 shadow-ambient rounded-4 overflow-hidden">
        <div className="table-responsive">
          <table className="table table-borderless align-middle mb-0">
            <thead className="bg-k-surface-low small text-uppercase text-k-muted fw-bold">
              <tr>
                <th className="px-4 py-3">Coach</th>
                <th className="py-3">Specialite</th>
                <th className="py-3">Tarif</th>
                <th className="py-3">Statut</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coaches.map((coach) => (
                <tr key={coach.id} className="border-top border-light">
                  <td className="px-4 py-3">
                    <div className="d-flex align-items-center gap-2">
                      <img src={coach.avatar || img.coachCarlos} alt="" width={40} height={40} className="rounded-circle object-fit-cover" />
                      <span className="fw-bold">{buildFullName(coach)}</span>
                    </div>
                  </td>
                  <td className="small">{coach.specialite || "Coach padel"}</td>
                  <td className="fw-bold text-k-primary">{formatCurrency(coach.tarif || 0)}</td>
                  <td>
                    <span className={`badge rounded-pill ${coach.statut === "active" ? "bg-success bg-opacity-10 text-success" : "bg-secondary"}`}>
                      {coach.statut === "active" ? "Actif" : coach.statut}
                    </span>
                  </td>
                  <td className="px-4 text-end">
                    <button
                      type="button"
                      className="btn btn-light rounded-circle"
                      style={{ width: 52, height: 52 }}
                      onClick={() => setCoachToDelete(coach)}
                      aria-label="Supprimer le coach"
                    >
                      <AppIcon name="delete" size={24} className="text-danger" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {coachToDelete ? (
        <ConfirmActionModal
          title="Supprimer le coach"
          description={`Confirmer la suppression du coach ${buildFullName(coachToDelete)}.`}
          confirmLabel="Supprimer"
          iconName="delete"
          onCancel={() => setCoachToDelete(null)}
          onConfirm={async () => {
            await deleteCoach(coachToDelete.id);
            setCoachToDelete(null);
          }}
        />
      ) : null}
    </AdminLayout>
  );
}
