import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import AppIcon from "../../components/AppIcon";
import { apiRequest } from "../../lib/api";
import { readFileAsDataUrl } from "../../lib/profileFormUtils";
import { ADMIN_ROUTES } from "../../router/paths";

export default function TerrainAjoutAdminPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    type: "Exterieur",
    location: "",
    pricePerHour: 40,
    status: "available",
    image: "/images/terrains/terrain1.jpeg",
    description: "",
    caption: "",
    featured: false,
    badges: "Nouveau",
  });
  const [error, setError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");

  async function handleImageUpload(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const image = await readFileAsDataUrl(file);
      setForm((current) => ({ ...current, image }));
      setUploadMessage(file.name);
      setError("");
    } catch (fileError) {
      setError(fileError.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      await apiRequest("/api/terrains", {
        method: "POST",
        body: {
          ...form,
          badges: String(form.badges || "")
            .split(",")
            .map((badge) => badge.trim())
            .filter(Boolean),
        },
      });
      navigate(ADMIN_ROUTES.TERRAINS, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <AdminLayout title="Ajout terrain">
      <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3 modal-backdrop-k" style={{ zIndex: 1040 }}>
        <div className="card border-0 shadow-ambient rounded-4 overflow-hidden w-100 bg-k-surface-lowest d-flex flex-column" style={{ maxWidth: 720, maxHeight: "calc(100vh - 2rem)" }}>
          <div className="bg-white p-4 d-flex justify-content-between align-items-start border-bottom">
            <div>
              <h2 className="h4 fw-bold mb-1 text-k-primary">Ajouter un nouveau terrain</h2>
              <p className="small mb-0 text-k-muted">Configurez les details du terrain.</p>
            </div>
            <Link
              to={ADMIN_ROUTES.TERRAINS}
              className="btn btn-light rounded-circle d-inline-flex align-items-center justify-content-center p-0 border"
              style={{ width: 46, height: 46 }}
              aria-label="Fermer le modal"
            >
              <AppIcon name="close" size={22} className="text-k-primary" />
            </Link>
          </div>
          <div className="p-4 overflow-auto">
            <form id="terrain-create-form" className="row g-3" onSubmit={handleSubmit}>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Nom du terrain</label>
                <input
                  className="form-control border-0 bg-k-surface-low rounded-3 py-2"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Localisation</label>
                <input
                  className="form-control border-0 bg-k-surface-low rounded-3 py-2"
                  value={form.location}
                  onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))}
                  placeholder="Zone Premium, Terrasse Ouest..."
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Type</label>
                <select
                  className="form-select border-0 bg-k-surface-low rounded-3 py-2"
                  value={form.type}
                  onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
                >
                  <option value="Exterieur">Exterieur</option>
                  <option value="Interieur">Interieur</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Prix / heure</label>
                <input
                  type="number"
                  min="0"
                  className="form-control border-0 bg-k-surface-low rounded-3 py-2"
                  value={form.pricePerHour}
                  onChange={(event) => setForm((current) => ({ ...current, pricePerHour: Number(event.target.value) }))}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Statut</label>
                <select
                  className="form-select border-0 bg-k-surface-low rounded-3 py-2"
                  value={form.status}
                  onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                >
                  <option value="available">Disponible</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="busy">Complet</option>
                </select>
              </div>

              <div className="col-12">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Image</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-control border-0 bg-k-surface-low rounded-3 py-2"
                  onChange={handleImageUpload}
                />
                <div className="small text-k-muted mt-2">Vous pouvez uploader une image du terrain directement depuis votre ordinateur.</div>
                {uploadMessage ? <div className="small text-success mt-1">Image selectionnee : {uploadMessage}</div> : null}
              </div>

              {form.image ? (
                <div className="col-12">
                  <div className="rounded-4 bg-k-surface-low p-3 d-flex align-items-center gap-3">
                    <img src={form.image} alt="Apercu terrain" width={96} height={72} className="rounded-3 object-fit-cover" />
                    <div>
                      <div className="fw-semibold text-k-primary">Apercu de l'image</div>
                      <div className="small text-k-muted">Cette image sera visible dans l’espace client pour la reservation.</div>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Description</label>
                <textarea
                  rows={3}
                  className="form-control border-0 bg-k-surface-low rounded-3 py-2"
                  value={form.description}
                  onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  placeholder="Terrain panoramique premium pour matchs et cours."
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Caption</label>
                <textarea
                  rows={3}
                  className="form-control border-0 bg-k-surface-low rounded-3 py-2"
                  value={form.caption}
                  onChange={(event) => setForm((current) => ({ ...current, caption: event.target.value }))}
                  placeholder="Vue degagee et ambiance club."
                />
              </div>

              <div className="col-md-8">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Badges</label>
                <input
                  className="form-control border-0 bg-k-surface-low rounded-3 py-2"
                  value={form.badges}
                  onChange={(event) => setForm((current) => ({ ...current, badges: event.target.value }))}
                  placeholder="Nouveau, Premium, Exterieur"
                />
              </div>
              <div className="col-md-4 d-flex align-items-end">
                <div className="form-check rounded-3 bg-k-surface-low px-3 py-3 w-100">
                  <input
                    id="featured-terrain"
                    type="checkbox"
                    className="form-check-input"
                    checked={form.featured}
                    onChange={(event) => setForm((current) => ({ ...current, featured: event.target.checked }))}
                  />
                  <label htmlFor="featured-terrain" className="form-check-label small fw-semibold text-k-primary">
                    Afficher en vedette
                  </label>
                </div>
              </div>

              {error ? <div className="col-12 small text-danger">{error}</div> : null}
            </form>
          </div>
          <div className="p-4 border-top bg-white d-flex justify-content-end gap-2">
            <Link to={ADMIN_ROUTES.TERRAINS} className="btn btn-light rounded-pill px-4 fw-semibold">
              Annuler
            </Link>
            <button type="submit" form="terrain-create-form" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4 fw-bold">
              Enregistrer le terrain
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
