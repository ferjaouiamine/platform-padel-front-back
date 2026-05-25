import { useEffect, useRef, useState } from "react";
import AppFrame from "../../components/AppFrame";
import AppIcon from "../../components/AppIcon";
import AppSidebar from "../../components/AppSidebar";
import { useAuth } from "../../context/AuthContext";
import { PLAYER_CLUB_NAV } from "../../data/navConfig";
import { img } from "../../data/assets";
import { apiRequest } from "../../lib/api";
import { readFileAsDataUrl } from "../../lib/profileFormUtils";

const PLAYER_LEVELS = ["Debutant", "Intermediaire", "Avance"];

export default function ProfilPage() {
  const { updateStoredUser, user } = useAuth();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    nomComplet: "",
    telephone: "",
    niveau: "",
    avatar: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      nomComplet: user?.fullName || "",
      telephone: user?.telephone || "",
      niveau: user?.niveau || "",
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
    setSaving(true);
    setMessage("");
    setError("");

    const [prenom = "", ...rest] = form.nomComplet.trim().split(" ");
    const nom = rest.join(" ") || prenom;

    try {
      const response = await apiRequest("/api/users/me", {
        method: "PUT",
        body: {
          prenom,
          nom,
          telephone: form.telephone,
          niveau: form.niveau,
          avatar: form.avatar,
        },
      });

      updateStoredUser(response.data);
      setMessage("Profil mis a jour avec succes.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppFrame title="Mon profil">
      <div className="d-flex flex-grow-1 overflow-auto min-h-0">
        <AppSidebar navItems={PLAYER_CLUB_NAV} className="d-none d-md-flex flex-column bg-light border-end py-4 px-3 sidebar-fixed-w" />

        <main className="flex-grow-1 p-3 p-md-4 p-xl-5 bg-k-surface">
          <div className="mx-auto" style={{ maxWidth: 1040 }}>
            <section className="bg-white rounded-k-xl shadow-ambient p-4 p-md-5">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
                <div>
                  <h2 className="h3 fw-bold text-k-primary mb-1">Informations personnelles</h2>
                  <p className="text-k-muted mb-0">Vous pouvez modifier votre photo de profil et vos coordonnees ici.</p>
                </div>
                <div className="rounded-pill bg-k-surface-low px-3 py-2 small fw-semibold text-k-primary">
                  Modification instantanee
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="row g-4">
                  <div className="col-12">
                    <div className="rounded-4 bg-k-surface-low px-4 py-4 d-flex flex-column flex-md-row align-items-center gap-3 gap-md-4">
                      <div className="position-relative flex-shrink-0">
                        <img
                          src={form.avatar || img.profilAvatar}
                          alt="Profil utilisateur"
                          width={96}
                          height={96}
                          className="rounded-circle object-fit-cover border border-3 border-white shadow"
                        />
                        <button
                          type="button"
                          className="btn btn-light rounded-circle d-flex align-items-center justify-content-center position-absolute bottom-0 end-0 shadow-sm"
                          style={{ width: 38, height: 38 }}
                          onClick={() => fileInputRef.current?.click()}
                          aria-label="Changer la photo de profil"
                        >
                          <AppIcon name="settings" size={16} className="text-k-primary" />
                        </button>
                      </div>
                      <div className="text-center text-md-start">
                        <div className="h5 fw-bold text-k-primary mb-1">{user?.fullName || "Joueur"}</div>
                        <div className="text-k-muted mb-2">{user?.email || "Aucune adresse e-mail"}</div>
                        <button type="button" className="btn btn-outline-primary rounded-pill px-4 fw-semibold" onClick={() => fileInputRef.current?.click()}>
                          Modifier la photo
                        </button>
                        <input ref={fileInputRef} type="file" accept="image/*" className="d-none" onChange={handleAvatarChange} />
                      </div>
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold text-uppercase text-k-muted">Nom complet</label>
                    <input
                      className="form-control border-0 bg-k-surface-low py-3 px-4 rounded-4"
                      value={form.nomComplet}
                      onChange={(event) => setForm((current) => ({ ...current, nomComplet: event.target.value }))}
                      placeholder="Votre nom complet"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-uppercase text-k-muted">Adresse e-mail</label>
                    <input
                      type="email"
                      className="form-control border-0 bg-k-surface-low py-3 px-4 rounded-4"
                      value={user?.email || ""}
                      readOnly
                    />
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
                    <label className="form-label small fw-bold text-uppercase text-k-muted">Niveau</label>
                    <select
                      className="form-select border-0 bg-k-surface-low py-3 px-4 rounded-4"
                      value={form.niveau}
                      onChange={(event) => setForm((current) => ({ ...current, niveau: event.target.value }))}
                    >
                      <option value="">Selectionner</option>
                      {PLAYER_LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-uppercase text-k-muted">Photo actuelle</label>
                    <div className="rounded-4 bg-k-surface-low px-3 py-3 d-flex align-items-center gap-3 h-100">
                      <img
                        src={form.avatar || img.profilAvatar}
                        alt="Apercu de l'avatar"
                        width={56}
                        height={56}
                        className="rounded-circle object-fit-cover"
                      />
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
                  <button
                    type="button"
                    className="btn btn-light rounded-pill px-4 py-3 fw-semibold"
                    onClick={() =>
                      setForm({
                        nomComplet: user?.fullName || "",
                        telephone: user?.telephone || "",
                        niveau: user?.niveau || "",
                        avatar: user?.avatar || "",
                      })
                    }
                  >
                    Reinitialiser
                  </button>
                  <button type="submit" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-5 py-3 fw-bold" disabled={saving}>
                    {saving ? "Enregistrement..." : "Enregistrer les modifications"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </main>
      </div>
    </AppFrame>
  );
}
