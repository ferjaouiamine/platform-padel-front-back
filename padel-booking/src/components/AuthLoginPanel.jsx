import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AUTH_ROUTES, getDefaultRouteForRole } from "../router/paths";

const LOGIN_ROLES = [
  { value: "joueur", label: "Joueur" },
  { value: "coach", label: "Coach" },
  { value: "admin", label: "Admin" },
];

export default function AuthLoginPanel({
  className = "",
  onSuccess,
  title = "Connectez-vous",
  subtitle = "Choisissez votre espace puis entrez vos identifiants.",
  hideRegisterLink = false,
}) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ role: "joueur", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const session = await login(form);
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
      <div className="text-center text-lg-start mb-4">
        <h2 className="h1 fw-bold text-k-primary font-headline mb-2">{title}</h2>
        <p className="text-k-muted fw-medium mb-0">{subtitle}</p>
      </div>

      <form className="d-flex flex-column gap-3" onSubmit={handleSubmit}>
        <div>
          <label className="form-label small fw-semibold text-k-muted">Je me connecte en tant que</label>
          <div className="row g-2">
            {LOGIN_ROLES.map((role) => (
              <div key={role.value} className="col-4">
                <button
                  type="button"
                  className={`btn w-100 rounded-4 py-3 fw-semibold ${
                    form.role === role.value ? "kinetic-gradient text-white border-0" : "btn-light text-k-primary border"
                  }`}
                  onClick={() => setForm((current) => ({ ...current, role: role.value }))}
                >
                  {role.label}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="form-label small fw-semibold text-k-muted" htmlFor="email">
            Adresse e-mail
          </label>
          <input
            id="email"
            type="email"
            className="form-control form-control-k border-0"
            placeholder="nom@exemple.com"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            required
          />
        </div>

        <div>
          <label className="form-label small fw-semibold text-k-muted" htmlFor="pw">
            Mot de passe
          </label>
          <input
            id="pw"
            type="password"
            className="form-control form-control-k border-0"
            placeholder="********"
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
            required
          />
        </div>

        {error ? <div className="small text-danger">{error}</div> : null}

        <button type="submit" className="btn btn-kinetic kinetic-gradient text-white w-100 py-3 rounded-pill fw-bold" disabled={loading}>
          {loading ? "Connexion..." : `Entrer dans l'espace ${form.role}`}
        </button>
      </form>

      {!hideRegisterLink ? (
        <p className="text-center text-k-muted mt-4 mb-0">
          Pas encore de compte ?{" "}
          <Link to={AUTH_ROUTES.REGISTER} className="fw-bold text-k-secondary text-decoration-none">
            S&apos;inscrire
          </Link>
        </p>
      ) : null}
    </div>
  );
}
