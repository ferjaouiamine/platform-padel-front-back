import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import AppIcon from "../../components/AppIcon";
import { apiRequest } from "../../lib/api";
import { buildSuggestedSlug, readFileAsDataUrl } from "../../lib/profileFormUtils";
import { ADMIN_ROUTES } from "../../router/paths";

const INITIAL_FORM = {
  prenom: "",
  nom: "",
  slug: "",
  email: "",
  password: "secret123",
  confirmPassword: "secret123",
  telephone: "",
  club: "Padel Booking Tunis",
  ville: "Tunis",
  niveau: "",
  specialite: "",
  tarif: 0,
  experience: 0,
  bio: "",
  avatar: "",
  role: "coach",
  statut: "active",
};

export default function CoachAjoutAdminPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    if (slugTouched) {
      return;
    }

    setForm((current) => ({
      ...current,
      slug: buildSuggestedSlug(current.prenom, current.nom),
    }));
  }, [form.nom, form.prenom, slugTouched]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: ["tarif", "experience"].includes(name) ? Number(value || 0) : value,
    }));
  }

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      setForm((current) => ({ ...current, avatar: "" }));
      setAvatarPreview("");
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setForm((current) => ({ ...current, avatar: dataUrl }));
      setAvatarPreview(dataUrl);
    } catch (fileError) {
      setError(fileError.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("La confirmation du mot de passe ne correspond pas.");
      return;
    }

    try {
      await apiRequest("/api/users", {
        method: "POST",
        body: form,
      });
      navigate(ADMIN_ROUTES.COACHES, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <AdminLayout title="Ajout coach">
      <div
        className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
        style={{ background: "rgba(23,28,31,0.2)", backdropFilter: "blur(6px)", zIndex: 1040 }}
      >
        <div
          className="card border-0 shadow-ambient rounded-4 w-100 bg-k-surface-lowest d-flex flex-column"
          style={{ maxWidth: 1180, maxHeight: "calc(100vh - 1.5rem)" }}
        >
          <div className="p-4 p-lg-5 d-flex justify-content-between align-items-start border-bottom border-light flex-shrink-0">
            <div>
              <h2 className="h4 fw-bold text-k-primary mb-1">Ajouter un nouveau coach</h2>
              <p className="small text-k-muted mb-0">
                Remplissez les champs du coach comme dans la collection utilisateur.
              </p>
            </div>
            <Link
              to={ADMIN_ROUTES.COACHES}
              className="btn btn-light rounded-circle d-inline-flex align-items-center justify-content-center p-0 border"
              style={{ width: 48, height: 48 }}
              aria-label="Fermer"
            >
              <AppIcon name="close" size={22} className="text-k-primary" />
            </Link>
          </div>
          <form className="d-flex flex-column flex-grow-1 min-h-0" onSubmit={handleSubmit}>
            <div className="p-4 p-lg-5 overflow-auto d-flex flex-column gap-3">
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Prenom</label>
                <input
                  name="prenom"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.prenom}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Nom</label>
                <input
                  name="nom"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.nom}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Slug</label>
                <input
                  name="slug"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    updateField(event);
                  }}
                  required
                />
              </div>
            </div>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.email}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Mot de passe</label>
                <input
                  type="password"
                  name="password"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.password}
                  onChange={updateField}
                  minLength={6}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Confirmation</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.confirmPassword}
                  onChange={updateField}
                  minLength={6}
                  required
                />
              </div>
            </div>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Telephone</label>
                <input
                  name="telephone"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.telephone}
                  onChange={updateField}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Club</label>
                <input
                  name="club"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.club}
                  onChange={updateField}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Ville</label>
                <input
                  name="ville"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.ville}
                  onChange={updateField}
                />
              </div>
            </div>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Specialite</label>
                <input
                  name="specialite"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.specialite}
                  onChange={updateField}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Tarif DT/h</label>
                <input
                  type="number"
                  name="tarif"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.tarif}
                  onChange={updateField}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Experience</label>
                <input
                  type="number"
                  name="experience"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.experience}
                  onChange={updateField}
                />
              </div>
            </div>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Statut</label>
                <select
                  name="statut"
                  className="form-select border-0 bg-k-surface-low rounded-pill py-3"
                  value={form.statut}
                  onChange={updateField}
                >
                  <option value="active">Active</option>
                  <option value="leave">Leave</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Avatar</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-control border-0 bg-k-surface-low rounded-pill py-3"
                  onChange={handleAvatarChange}
                />
              </div>
            </div>
            {avatarPreview ? (
              <div className="rounded-4 bg-k-surface-low p-3 d-flex align-items-center gap-3">
                <img
                  src={avatarPreview}
                  alt="Apercu avatar coach"
                  width={64}
                  height={64}
                  className="rounded-circle object-fit-cover"
                />
                <span className="small text-k-muted">Apercu de la photo du coach</span>
              </div>
            ) : null}
            <div>
              <label className="form-label small fw-bold text-uppercase text-k-muted">Biographie</label>
              <textarea
                name="bio"
                className="form-control border-0 bg-k-surface-low rounded-4"
                rows={5}
                value={form.bio}
                onChange={updateField}
              />
            </div>
            {error ? <div className="small text-danger">{error}</div> : null}
            </div>
            <div className="d-flex justify-content-between align-items-center gap-3 p-4 p-lg-5 border-top border-light bg-white flex-shrink-0">
              <Link to={ADMIN_ROUTES.COACHES} className="btn btn-light rounded-pill px-4 py-3 fw-semibold">
                Annuler
              </Link>
              <button type="submit" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-5 py-3 fw-bold">
                Creer le compte coach
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="opacity-25 user-select-none" style={{ minHeight: 300 }}>
        <p className="text-k-muted">Panneau admin (arriere-plan)</p>
      </div>
    </AdminLayout>
  );
}
