import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import AppIcon from "../../components/AppIcon";
import ConfirmActionModal from "../../components/ConfirmActionModal";
import { img } from "../../data/assets";
import { apiRequest } from "../../lib/api";
import { formatPricePerHour, terrainStatusClass, terrainStatusLabel } from "../../lib/formatters";
import { ADMIN_ROUTES } from "../../router/paths";

export default function TerrainsAdminPage() {
  const [terrains, setTerrains] = useState([]);
  const [editTerrain, setEditTerrain] = useState(null);
  const [deleteTerrain, setDeleteTerrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadTerrains() {
      try {
        const response = await apiRequest("/api/terrains");
        if (!cancelled) {
          setTerrains(response.data || []);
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

    loadTerrains();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSaveEdit(event) {
    event.preventDefault();
    setError("");

    try {
      const response = await apiRequest(`/api/terrains/${editTerrain.id}`, {
        method: "PUT",
        body: {
          name: editTerrain.name,
          type: editTerrain.type,
          location: editTerrain.location,
          pricePerHour: Number(editTerrain.pricePerHour),
          status: editTerrain.status,
          description: editTerrain.description,
          caption: editTerrain.caption,
          image: editTerrain.image,
          featured: editTerrain.featured,
        },
      });
      setTerrains((current) => current.map((terrain) => (terrain.id === editTerrain.id ? response.data : terrain)));
      setEditTerrain(null);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleConfirmDelete() {
    setError("");

    try {
      await apiRequest(`/api/terrains/${deleteTerrain.id}`, {
        method: "DELETE",
      });
      setTerrains((current) => current.filter((terrain) => terrain.id !== deleteTerrain.id));
      setDeleteTerrain(null);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <AdminLayout title="Gestion des terrains">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h1 className="h2 fw-bold text-k-primary">Gestion des terrains</h1>
          <p className="text-k-muted mb-0">Disponibilites et configurations de vos espaces.</p>
        </div>
        <Link to={ADMIN_ROUTES.TERRAINS_CREATE} className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4 py-3 fw-bold">
          Ajouter un terrain
        </Link>
      </div>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {loading ? <div className="text-k-muted mb-3">Chargement des terrains...</div> : null}
      <div className="row g-3 mb-4">
        {[
          [terrains.length, "Total terrains"],
          [terrains.filter((terrain) => terrain.status === "available").length, "Disponibles"],
          [terrains.filter((terrain) => terrain.status === "maintenance").length, "Maintenance"],
          [`${terrains.length ? Math.round((terrains.filter((terrain) => terrain.status !== "available").length / terrains.length) * 100) : 0}%`, "Occupation"],
        ].map(([value, label]) => (
          <div key={label} className="col-6 col-xl-3">
            <div className="card border-0 shadow-ambient rounded-4 p-4">
              <p className="small text-k-muted text-uppercase fw-bold mb-1">{label}</p>
              <p className="h3 fw-bold text-k-primary mb-0">{value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="card border-0 shadow-ambient rounded-4 overflow-hidden">
        <div className="table-responsive">
          <table className="table table-borderless align-middle mb-0">
            <thead className="bg-k-surface-low small text-uppercase text-k-muted fw-bold">
              <tr>
                <th className="px-4 py-3">Terrain</th>
                <th className="py-3">Type</th>
                <th className="py-3">Prix / h</th>
                <th className="py-3">Statut</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {terrains.map((terrain) => (
                <tr key={terrain.id} className="border-top border-light">
                  <td className="px-4 py-3">
                    <div className="d-flex align-items-center gap-3">
                      <img src={terrain.image || img.terrainThumb} alt="" width={64} height={48} className="rounded-3 object-fit-cover" />
                      <span className="fw-bold">{terrain.name}</span>
                    </div>
                  </td>
                  <td className="small text-k-muted">{terrain.type}</td>
                  <td className="fw-bold text-k-primary">{formatPricePerHour(terrain.pricePerHour)}</td>
                  <td>
                    <span className={`badge rounded-pill ${terrainStatusClass(terrain.status)}`}>{terrainStatusLabel(terrain.status)}</span>
                  </td>
                  <td className="px-4 text-end">
                    <button type="button" className="btn btn-light rounded-circle me-2" style={{ width: 52, height: 52 }} onClick={() => setEditTerrain({ ...terrain })} aria-label="Modifier le terrain">
                      <AppIcon name="edit" size={24} className="text-k-primary" />
                    </button>
                    <button type="button" className="btn btn-light rounded-circle" style={{ width: 52, height: 52 }} onClick={() => setDeleteTerrain(terrain)} aria-label="Supprimer le terrain">
                      <AppIcon name="delete" size={24} className="text-danger" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editTerrain ? (
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-flex align-items-center justify-content-center" style={{ zIndex: 1050 }}>
          <div className="card rounded-4 shadow-ambient w-100" style={{ maxWidth: 620 }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h2 className="h5 fw-bold mb-1">Modifier le terrain</h2>
                  <p className="small text-k-muted mb-0">Mettez a jour les informations du terrain.</p>
                </div>
                <button
                  type="button"
                  className="btn btn-light rounded-circle d-inline-flex align-items-center justify-content-center"
                  style={{ width: 44, height: 44 }}
                  onClick={() => setEditTerrain(null)}
                  aria-label="Fermer"
                >
                  <AppIcon name="close" size={21} className="text-k-primary" />
                </button>
              </div>
              <form onSubmit={handleSaveEdit} className="row g-3">
                <div className="col-12">
                  <label className="form-label small text-uppercase text-k-muted">Nom</label>
                  <input className="form-control border-0 bg-k-surface-low rounded-3" value={editTerrain.name} onChange={(event) => setEditTerrain((current) => ({ ...current, name: event.target.value }))} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-uppercase text-k-muted">Type</label>
                  <input className="form-control border-0 bg-k-surface-low rounded-3" value={editTerrain.type} onChange={(event) => setEditTerrain((current) => ({ ...current, type: event.target.value }))} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-uppercase text-k-muted">Prix / h</label>
                  <input type="number" className="form-control border-0 bg-k-surface-low rounded-3" value={editTerrain.pricePerHour} onChange={(event) => setEditTerrain((current) => ({ ...current, pricePerHour: event.target.value }))} />
                </div>
                <div className="col-12">
                  <label className="form-label small text-uppercase text-k-muted">Statut</label>
                  <select className="form-select border-0 bg-k-surface-low rounded-3" value={editTerrain.status} onChange={(event) => setEditTerrain((current) => ({ ...current, status: event.target.value }))}>
                    <option value="available">Disponible</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="busy">Complet</option>
                  </select>
                </div>
                <div className="col-12 d-flex justify-content-end gap-2 mt-3">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setEditTerrain(null)}>
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4">
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {deleteTerrain ? (
        <ConfirmActionModal
          title="Supprimer le terrain"
          description={`Confirmer la suppression du terrain ${deleteTerrain.name}.`}
          confirmLabel="Supprimer"
          iconName="delete"
          onCancel={() => setDeleteTerrain(null)}
          onConfirm={handleConfirmDelete}
        />
      ) : null}
    </AdminLayout>
  );
}
