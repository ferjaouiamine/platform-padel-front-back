import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppSidebar from "../../components/AppSidebar";
import AppFrame from "../../components/AppFrame";
import { PLAYER_CLUB_NAV } from "../../data/navConfig";
import { apiRequest } from "../../lib/api";
import { buildFullName, formatCurrency } from "../../lib/formatters";
import { PLAYER_ROUTES } from "../../router/paths";

function CoachCard({ coach }) {
  return (
    <div className="card border-0 rounded-k-xl shadow-ambient overflow-hidden h-100">
      <div className="coach-card-media">
        <img src={coach.avatar || "/images/coaches/coach1.jpg"} alt={`Portrait de ${buildFullName(coach)}`} className="coach-card-media__img" loading="lazy" />
      </div>
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start mb-2 gap-3">
          <h3 className="h5 fw-bold text-k-primary mb-0">{buildFullName(coach)}</h3>
          <span className="fw-bold text-k-primary">
            {formatCurrency(coach.tarif || 0)}<span className="small fw-normal text-k-muted">/h</span>
          </span>
        </div>
        <p className="small text-k-secondary fw-semibold mb-2">{coach.specialite || "Coach padel"}</p>
        <p className="small text-k-muted mb-3">{coach.bio || "Profil coach disponible pour cours individuels et collectifs."}</p>
        <div className="d-flex flex-column gap-2">
          <Link to={PLAYER_ROUTES.COACH_DETAIL.to(coach.slug || coach.id)} className="btn kinetic-gradient text-white rounded-pill py-2 small fw-bold text-center text-decoration-none w-100">
            Voir le profil
          </Link>
          <div className="row g-2">
            <div className="col-6">
              <Link to={PLAYER_ROUTES.MESSAGING} className="btn btn-light rounded-3 py-2 small w-100 text-decoration-none text-k-primary text-center">
                <span className="material-symbols-outlined d-block">chat_bubble</span>
                Message
              </Link>
            </div>
            <div className="col-6">
              <div className="btn btn-light rounded-3 py-2 small w-100 text-k-primary text-center disabled">
                <span className="material-symbols-outlined d-block">workspace_premium</span>
                {coach.experience ? `${coach.experience} ans` : "Disponible"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AnnuaireCoachsPage() {
  const [coaches, setCoaches] = useState([]);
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

  return (
    <AppFrame title="Annuaire des coachs">
      <div className="d-flex flex-column flex-grow-1 overflow-hidden min-h-0">
        <nav className="navbar navbar-light glass-header-bar border-bottom py-2 px-3 sticky-top">
          <div className="container-fluid" style={{ maxWidth: "80rem" }}>
            <span className="navbar-brand fw-bold text-gradient-brand mb-0">Padel Booking</span>
            <div className="d-none d-md-flex gap-3 ms-auto align-items-center">
              <Link className="nav-link text-k-muted py-1" to={PLAYER_ROUTES.TERRAINS}>
                Terrains
              </Link>
              <Link className="nav-link fw-bold text-k-primary py-1" to={PLAYER_ROUTES.COACHES}>
                Coachs
              </Link>
            </div>
          </div>
        </nav>
        <div className="d-flex flex-grow-1 overflow-auto min-h-0">
          <AppSidebar navItems={PLAYER_CLUB_NAV} />
          <main className="flex-grow-1 p-4 p-lg-5 bg-k-surface" style={{ maxWidth: "100%" }}>
            <header className="mb-5">
              <h1 className="display-5 fw-bold text-k-primary tracking-tight-k mb-3">Nos coachs experts</h1>
              <p className="text-k-muted col-lg-10 lead mb-2">Retrouvez les coachs du club et choisissez celui qui correspond le mieux a votre style de jeu.</p>
            </header>
            {error ? <div className="alert alert-danger">{error}</div> : null}
            {loading ? <div className="text-k-muted">Chargement des coachs...</div> : null}
            <div className="row g-4">
              {coaches.map((coach) => (
                <div key={coach.id} className="col-md-6 col-xl-3">
                  <CoachCard coach={coach} />
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    </AppFrame>
  );
}
