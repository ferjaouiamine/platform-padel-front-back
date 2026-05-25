import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { readFileAsDataUrl } from "../lib/profileFormUtils";
import { getDefaultRouteForRole } from "../router/paths";

const PLAYER_LEVELS = ["Debutant", "Intermediaire", "Avance"];
const MAX_AVATAR_SIZE_BYTES = 4 * 1024 * 1024;

const INITIAL_FORM = {
  prenom: "",
  nom: "",
  email: "",
  password: "",
  confirmPassword: "",
  telephone: "",
  niveau: "Intermediaire",
  avatar: "",
};

export default function AuthRegisterPanel({ className = "", onSuccess, title = "Creer un compte joueur", subtitle = "Renseignez vos informations pour acceder a votre espace joueur." }) {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [wantsCustomAvatar, setWantsCustomAvatar] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      setForm((current) => ({ ...current, avatar: "" }));
      setAvatarPreview("");
      return;
    }

    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      setForm((current) => ({ ...current, avatar: "" }));
      setAvatarPreview("");
      setError("La photo est trop lourde. Choisissez une image de moins de 4 Mo.");
      return;
    }

    try {
      setError("");
      const dataUrl = await readFileAsDataUrl(file);
      setForm((current) => ({
        ...current,
        avatar: dataUrl,
      }));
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

    setLoading(true);

    try {
      const session = await register({
        ...form,
        role: "joueur",
        avatar: wantsCustomAvatar ? form.avatar : "",
      });
      onSuccess?.(session);
      navigate(getDefaultRouteForRole(session.user.role), { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={className}>
      <div className="mb-4">
        <h2 className="h1 fw-bold text-k-primary font-headline mb-2">{title}</h2>
        <p className="text-k-muted fw-medium mb-0">{subtitle}</p>
      </div>

      <form className="row g-3" onSubmit={handleSubmit}>
        <div className="col-md-6">
          <label className="form-label small fw-bold text-uppercase text-k-muted">Prenom</label>
          <input name="prenom" className="form-control border-0 py-3 px-3 rounded-4 bg-k-surface-low" value={form.prenom} onChange={updateField} required />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-bold text-uppercase text-k-muted">Nom</label>
          <input name="nom" className="form-control border-0 py-3 px-3 rounded-4 bg-k-surface-low" value={form.nom} onChange={updateField} required />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-bold text-uppercase text-k-muted">Adresse e-mail</label>
          <input type="email" name="email" className="form-control border-0 py-3 px-3 rounded-4 bg-k-surface-low" value={form.email} onChange={updateField} required />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-bold text-uppercase text-k-muted">Telephone</label>
          <input name="telephone" className="form-control border-0 py-3 px-3 rounded-4 bg-k-surface-low" value={form.telephone} onChange={updateField} />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-bold text-uppercase text-k-muted">Mot de passe</label>
          <input type="password" name="password" className="form-control border-0 py-3 px-3 rounded-4 bg-k-surface-low" value={form.password} onChange={updateField} minLength={6} required />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-bold text-uppercase text-k-muted">Confirmer le mot de passe</label>
          <input type="password" name="confirmPassword" className="form-control border-0 py-3 px-3 rounded-4 bg-k-surface-low" value={form.confirmPassword} onChange={updateField} minLength={6} required />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-bold text-uppercase text-k-muted">Niveau</label>
          <select name="niveau" className="form-select border-0 py-3 px-3 rounded-4 bg-k-surface-low" value={form.niveau} onChange={updateField}>
            {PLAYER_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12">
          <div className="form-check rounded-4 bg-k-surface-low px-3 py-3">
            <input
              id="public-custom-avatar"
              type="checkbox"
              className="form-check-input"
              checked={wantsCustomAvatar}
              onChange={(event) => {
                const checked = event.target.checked;
                setWantsCustomAvatar(checked);
                if (!checked) {
                  setForm((current) => ({ ...current, avatar: "" }));
                  setAvatarPreview("");
                }
              }}
            />
            <label htmlFor="public-custom-avatar" className="form-check-label small fw-semibold text-k-primary">
              Je veux ajouter ma photo de profil
            </label>
          </div>
        </div>

        {wantsCustomAvatar ? (
          <div className="col-12">
            <label className="form-label small fw-bold text-uppercase text-k-muted">Photo de profil</label>
            <input type="file" accept="image/*" className="form-control border-0 py-3 px-3 rounded-4 bg-k-surface-low" onChange={handleAvatarChange} />
          </div>
        ) : null}

        {avatarPreview ? (
          <div className="col-12">
            <div className="d-flex align-items-center gap-3 rounded-4 bg-k-surface-low p-3">
              <img src={avatarPreview} alt="Apercu avatar" width={56} height={56} className="rounded-circle object-fit-cover" />
              <span className="small text-k-muted">Apercu de la photo selectionnee</span>
            </div>
          </div>
        ) : null}

        {error ? <div className="col-12 small text-danger">{error}</div> : null}
        <div className="col-12 pt-2">
          <button type="submit" className="btn btn-kinetic kinetic-gradient text-white rounded-pill py-3 fw-bold w-100" disabled={loading}>
            {loading ? "Creation..." : "Creer mon compte joueur"}
          </button>
        </div>
      </form>
    </div>
  );
}
