import { useEffect, useRef, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import AppIcon from "../../components/AppIcon";
import { useAuth } from "../../context/AuthContext";
import { img } from "../../data/assets";
import { apiRequest } from "../../lib/api";
import { readFileAsDataUrl } from "../../lib/profileFormUtils";

export default function Profil() {
  const { updateStoredUser, user } = useAuth();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    nomComplet: "",
    telephone: "",
    club: "",
    ville: "",
    avatar: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      nomComplet: user?.fullName || "",
      telephone: user?.telephone || "",
      club: user?.club || "",
      ville: user?.ville || "",
      avatar: user?.avatar || "",
    });
  }, [user]);

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const avatar = await readFileAsDataUrl(file);
      setForm((current) => ({ ...current, avatar }));
      setMessage("");
      setError("");
    } catch (fileError) {
      setError(fileError.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    const [prenom = "", ...rest] = form.nomComplet.trim().split(" ");
    const nom = rest.join(" ") || prenom;

    try {
      const response = await apiRequest("/api/users/me", {
        method: "PUT",
        body: {
          prenom,
          nom,
          telephone: form.telephone,
          club: form.club,
          ville: form.ville,
          avatar: form.avatar,
        },
      });
      updateStoredUser(response.data);
      setMessage("Profil admin mis a jour avec succes.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    setForm({
      nomComplet: user?.fullName || "",
      telephone: user?.telephone || "",
      club: user?.club || "",
      ville: user?.ville || "",
      avatar: user?.avatar || "",
    });
    setMessage("");
    setError("");
  }

  return (
    <AdminLayout title="Profil admin">
      <div className="mx-auto" style={{ maxWidth: 1080 }}>
        <section className="bg-white rounded-k-xl shadow-ambient p-4 p-md-5">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
            <div>
              <h2 className="h3 fw-bold text-k-primary mb-1">Mon profil admin</h2>
              <p className="text-k-muted mb-0">Gerez votre photo, vos coordonnees et vos informations de pilotage depuis une interface plus moderne.</p>
            </div>
            <div className="rounded-pill bg-k-surface-low px-3 py-2 small fw-semibold text-k-primary">
              Administration
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row g-4">
              <div className="col-12">
                <div className="rounded-4 bg-k-surface-low px-4 py-4 d-flex flex-column flex-lg-row align-items-center gap-4">
                  <div className="position-relative flex-shrink-0">
                    <img
                      src={form.avatar || user?.avatar || img.adminJean}
                      alt="Profil admin"
                      width={104}
                      height={104}
                      className="rounded-circle object-fit-cover border border-3 border-white shadow"
                    />
                    <button
                      type="button"
                      className="btn btn-light rounded-circle d-flex align-items-center justify-content-center position-absolute bottom-0 end-0 shadow-sm"
                      style={{ width: 38, height: 38 }}
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Modifier la photo de profil"
                    >
                      <AppIcon name="settings" size={16} className="text-k-primary" />
                    </button>
                  </div>

                  <div className="flex-grow-1 text-center text-lg-start">
                    <div className="h4 fw-bold text-k-primary mb-1">{user?.fullName || "Administrateur"}</div>
                    <div className="text-k-muted mb-3">{user?.email || "Aucune adresse e-mail"}</div>
                    <div className="d-flex flex-wrap justify-content-center justify-content-lg-start gap-2">
                      <span className="badge rounded-pill bg-primary bg-opacity-10 text-k-primary px-3 py-2">
                        {user?.roleLabel || "Admin"}
                      </span>
                      <span className="badge rounded-pill bg-k-surface text-k-primary px-3 py-2">
                        Pilotage du club
                      </span>
                    </div>
                  </div>

                  <div className="d-flex flex-column align-items-stretch align-items-lg-end gap-2">
                    <button type="button" className="btn btn-outline-primary rounded-pill px-4 fw-semibold" onClick={() => fileInputRef.current?.click()}>
                      Modifier la photo
                    </button>
                    <input ref={fileInputRef} type="file" accept="image/*" className="d-none" onChange={handleAvatarChange} />
                    <div className="small text-k-muted text-center text-lg-end">Photo et informations generales modifiables a tout moment.</div>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Nom complet</label>
                <input
                  className="form-control border-0 bg-k-surface-low py-3 px-4 rounded-4"
                  value={form.nomComplet}
                  onChange={(event) => setForm((current) => ({ ...current, nomComplet: event.target.value }))}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Email</label>
                <input type="email" className="form-control border-0 bg-k-surface-low py-3 px-4 rounded-4" value={user?.email || ""} readOnly />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Role</label>
                <input className="form-control border-0 bg-k-surface-low py-3 px-4 rounded-4" value={user?.roleLabel || ""} readOnly />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Telephone</label>
                <input
                  className="form-control border-0 bg-k-surface-low py-3 px-4 rounded-4"
                  value={form.telephone}
                  onChange={(event) => setForm((current) => ({ ...current, telephone: event.target.value }))}
                  placeholder="+216 XX XXX XXX"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Club</label>
                <input
                  className="form-control border-0 bg-k-surface-low py-3 px-4 rounded-4"
                  value={form.club}
                  onChange={(event) => setForm((current) => ({ ...current, club: event.target.value }))}
                  placeholder="Padel Booking Tunis"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Ville</label>
                <input
                  className="form-control border-0 bg-k-surface-low py-3 px-4 rounded-4"
                  value={form.ville}
                  onChange={(event) => setForm((current) => ({ ...current, ville: event.target.value }))}
                  placeholder="Tunis"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase text-k-muted">Photo actuelle</label>
                <div className="rounded-4 bg-k-surface-low px-3 py-3 d-flex align-items-center gap-3 h-100">
                  <img src={form.avatar || user?.avatar || img.adminJean} alt="Apercu avatar admin" width={56} height={56} className="rounded-circle object-fit-cover" />
                  <div>
                    <div className="fw-semibold text-k-primary">Photo de profil</div>
                    <button type="button" className="btn btn-link p-0 text-decoration-none small fw-bold" onClick={() => fileInputRef.current?.click()}>
                      Modifier la photo
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {message ? <div className="alert alert-success border-0 rounded-4 mt-4 mb-0">{message}</div> : null}
            {error ? <div className="alert alert-danger border-0 rounded-4 mt-4 mb-0">{error}</div> : null}

            <div className="d-flex flex-column flex-md-row justify-content-end gap-2 pt-4">
              <button type="button" className="btn btn-light rounded-pill px-4 py-3 fw-semibold" onClick={resetForm}>
                Reinitialiser
              </button>
              <button type="submit" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-5 py-3 fw-bold" disabled={saving}>
                {saving ? "Enregistrement..." : "Enregistrer les modifications"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </AdminLayout>
  );
}
