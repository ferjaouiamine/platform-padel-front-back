import { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import AppIcon from "../../components/AppIcon";
import ConfirmActionModal from "../../components/ConfirmActionModal";
import { SUPER_NAV } from "../../data/navConfig";
import { img } from "../../data/assets";
import { apiRequest } from "../../lib/api";
import { buildFullName, formatDate } from "../../lib/formatters";

const EMPTY_ADMIN = {
  prenom: "",
  nom: "",
  email: "",
  password: "secret123",
  telephone: "",
  role: "admin",
};

export default function AdminsPage() {
  const [admins, setAdmins] = useState([]);
  const [form, setForm] = useState(EMPTY_ADMIN);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [adminToDelete, setAdminToDelete] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadAdmins() {
      try {
        const response = await apiRequest("/api/users?role=admin");
        if (!cancelled) {
          setAdmins(response.data || []);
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

    loadAdmins();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      const response = await apiRequest("/api/users", {
        method: "POST",
        body: form,
      });
      setAdmins((current) => [response.data, ...current]);
      setForm(EMPTY_ADMIN);
      setSuccess("Compte administrateur cree avec succes.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteAdmin(adminId) {
    setError("");
    setSuccess("");

    try {
      await apiRequest(`/api/users/${adminId}`, {
        method: "DELETE",
      });
      setAdmins((current) => current.filter((admin) => admin.id !== adminId));
      setSuccess("Compte administrateur supprime.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <AdminLayout title="Gestion des administrateurs" navItems={SUPER_NAV}>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h2 className="h2 fw-bold text-k-primary mb-1">Gestion des administrateurs</h2>
          <p className="text-k-muted mb-0 col-lg-10">Creez, suivez et nettoyez les comptes admin de la plateforme.</p>
        </div>
      </div>
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-ambient rounded-4 p-4">
            <h3 className="h6 fw-bold mb-4 d-flex align-items-center gap-2">
              <span className="material-symbols-outlined text-k-primary">edit_note</span>
              Nouvel administrateur
            </h3>
            <form className="d-flex flex-column gap-3" onSubmit={handleSubmit}>
              <div>
                <label className="form-label small fw-bold text-uppercase text-k-muted">Prenom</label>
                <input
                  className="form-control border-0 bg-k-surface-low rounded-3"
                  value={form.prenom}
                  onChange={(event) => setForm((current) => ({ ...current, prenom: event.target.value }))}
                />
              </div>
              <div>
                <label className="form-label small fw-bold text-uppercase text-k-muted">Nom</label>
                <input
                  className="form-control border-0 bg-k-surface-low rounded-3"
                  value={form.nom}
                  onChange={(event) => setForm((current) => ({ ...current, nom: event.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="form-label small fw-bold text-uppercase text-k-muted">Email</label>
                <input
                  type="email"
                  className="form-control border-0 bg-k-surface-low rounded-3"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="form-label small fw-bold text-uppercase text-k-muted">Telephone</label>
                <input
                  className="form-control border-0 bg-k-surface-low rounded-3"
                  value={form.telephone}
                  onChange={(event) => setForm((current) => ({ ...current, telephone: event.target.value }))}
                />
              </div>
              <div>
                <label className="form-label small fw-bold text-uppercase text-k-muted">Mot de passe initial</label>
                <input
                  className="form-control border-0 bg-k-surface-low rounded-3"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  required
                />
              </div>
              {success ? <div className="small text-success">{success}</div> : null}
              {error ? <div className="small text-danger">{error}</div> : null}
              <button type="submit" className="btn btn-primary rounded-pill fw-bold py-3">
                Creer le compte
              </button>
            </form>
          </div>
          <div className="card border-0 text-white rounded-4 p-4 mt-3 kinetic-gradient">
            <p className="small opacity-75 mb-1">Capacite systeme</p>
            <h4 className="h5 fw-bold mb-3">{admins.length} admins actifs</h4>
            <div className="progress bg-white bg-opacity-25" style={{ height: 8 }}>
              <div
                className="progress-bar"
                style={{
                  width: `${Math.min(100, admins.length * 18)}%`,
                  background: "var(--k-secondary-fixed-dim)",
                }}
              />
            </div>
          </div>
        </div>
        <div className="col-lg-8">
          <div className="card border-0 shadow-ambient rounded-4 overflow-hidden">
            <div className="p-4 border-bottom border-light d-flex justify-content-between align-items-center">
              <div>
                <h3 className="h6 fw-bold mb-0">Liste des administrateurs</h3>
                <p className="small text-k-muted mb-0">{admins.length} administrateurs enregistres</p>
              </div>
            </div>
            <div className="table-responsive">
              <table className="table table-borderless align-middle mb-0">
                <thead className="bg-k-surface-low small text-uppercase text-k-muted fw-bold">
                  <tr>
                    <th className="px-4 py-3">Nom</th>
                    <th className="py-3">Contact</th>
                    <th className="py-3">Creation</th>
                    <th className="py-3">Statut</th>
                    <th className="px-4 py-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((admin) => (
                    <tr key={admin.id} className="border-top border-light">
                      <td className="px-4 py-3">
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={admin.avatar || img.adminJean}
                            alt=""
                            width={36}
                            height={36}
                            className="rounded-circle"
                          />
                          <div>
                            <div className="fw-bold small">{buildFullName(admin)}</div>
                            <div className="small text-k-muted">{admin.roleLabel}</div>
                          </div>
                        </div>
                      </td>
                      <td className="small">
                        <div>{admin.email}</div>
                        <div className="text-k-muted">{admin.telephone || "-"}</div>
                      </td>
                      <td className="small text-k-muted">{formatDate(admin.createdAt)}</td>
                      <td>
                        <span className="badge bg-success bg-opacity-10 text-success rounded-pill">
                          {admin.statut === "active" ? "Actif" : admin.statut}
                        </span>
                      </td>
                      <td className="px-4 text-end">
                        <button
                          type="button"
                          className="btn btn-light rounded-circle"
                          style={{ width: 52, height: 52 }}
                          onClick={() => setAdminToDelete(admin)}
                          aria-label="Supprimer l'administrateur"
                        >
                          <AppIcon name="delete" size={24} className="text-danger" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!loading && admins.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-4 py-4 text-center text-k-muted">
                        Aucun administrateur supplementaire.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      {adminToDelete ? (
        <ConfirmActionModal
          title="Supprimer l'administrateur"
          description={`Confirmer la suppression du compte ${buildFullName(adminToDelete)}.`}
          confirmLabel="Supprimer"
          iconName="delete"
          onCancel={() => setAdminToDelete(null)}
          onConfirm={async () => {
            await deleteAdmin(adminToDelete.id);
            setAdminToDelete(null);
          }}
        />
      ) : null}
    </AdminLayout>
  );
}
