import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppIcon from "../components/AppIcon";
import AuthLoginPanel from "../components/AuthLoginPanel";
import AuthRegisterPanel from "../components/AuthRegisterPanel";
import { PLAYER_COACHES } from "../data/coachesCatalog";
import { HOME_TERRAINS } from "../data/terrainsCatalog";
import { img } from "../data/assets";
import { apiRequest } from "../lib/api";
import { buildFullName, formatPricePerHour, terrainStatusClass, terrainStatusLabel } from "../lib/formatters";
import { AUTH_ROUTES } from "../router/paths";

const PUBLIC_SECTIONS = [
  { href: "#a-propos", label: "A propos" },
  { href: "#terrains", label: "Terrains" },
  { href: "#services", label: "Services" },
  { href: "#coachs", label: "Coachs" },
  { href: "#contact", label: "Contact" },
];

const PUBLIC_SERVICES = [
  {
    title: "Reservation de terrains",
    description: "Consultez les disponibilites, choisissez votre court et reservez rapidement votre session.",
    icon: "sports_tennis",
  },
  {
    title: "Cours avec coach",
    description: "Trouvez le bon coach, voyez ses cours planifies et reservez un accompagnement adapte a votre niveau.",
    icon: "school",
  },
  {
    title: "Pilotage intelligent",
    description: "Un espace admin complet pour suivre reservations, cours, coachs, absences et statistiques du club.",
    icon: "dashboard",
  },
];

function normalizePublicTerrain(terrain) {
  const formattedPrice =
    typeof terrain.price === "string" && terrain.price.trim()
      ? terrain.price
      : formatPricePerHour(terrain.pricePerHour || terrain.price || 0);

  return {
    id: terrain.id,
    title: terrain.name || terrain.title || "Terrain padel",
    image: terrain.image || "/images/terrains/terrain1.jpeg",
    description: terrain.description || terrain.caption || "Terrain disponible pour matchs et cours.",
    caption: terrain.caption || terrain.description || "",
    price: formattedPrice,
    status: terrain.status || "available",
    statusLabel: terrainStatusLabel(terrain.status || "available"),
    featured: Boolean(terrain.featured),
    badges: (terrain.badges || []).map((badge) =>
      typeof badge === "string" ? { label: badge, className: "bg-white bg-opacity-25 text-white" } : badge
    ),
  };
}

function normalizePublicCoach(coach) {
  return {
    id: coach.id,
    slug: coach.slug || coach.id,
    name: coach.name || buildFullName(coach),
    photo: coach.photo || coach.avatar || "/images/coaches/coach1.jpg",
    spec: coach.spec || coach.specialite || "Coach padel",
    tagline: coach.tagline || coach.bio || "Disponible pour cours individuels et collectifs.",
    exp: coach.exp || (coach.experience ? `${coach.experience} ans d'experience` : "Disponible au club"),
    rating: coach.rating || coach.niveau || "Coach certifie",
  };
}

export default function AccueilPublicPage() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login");
  const [terrains, setTerrains] = useState(() => HOME_TERRAINS.map(normalizePublicTerrain));
  const [coaches, setCoaches] = useState(() => PLAYER_COACHES.map(normalizePublicCoach));
  const [publicDataError, setPublicDataError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPublicData() {
      try {
        const [terrainsResponse, coachesResponse] = await Promise.all([
          apiRequest("/api/terrains"),
          apiRequest("/api/users?role=coach"),
        ]);

        if (cancelled) {
          return;
        }

        const nextTerrains = (terrainsResponse.data || []).map(normalizePublicTerrain);
        const nextCoaches = (coachesResponse.data || []).map(normalizePublicCoach);

        if (nextTerrains.length) {
          setTerrains(nextTerrains);
        }

        if (nextCoaches.length) {
          setCoaches(nextCoaches);
        }

        setPublicDataError("");
      } catch (requestError) {
        if (!cancelled) {
          setPublicDataError(requestError.message);
        }
      }
    }

    loadPublicData();

    return () => {
      cancelled = true;
    };
  }, []);

  const featuredTerrain = useMemo(() => terrains.find((terrain) => terrain.featured) || terrains[0], [terrains]);
  const otherTerrains = useMemo(() => terrains.filter((terrain) => terrain.id !== featuredTerrain?.id), [featuredTerrain?.id, terrains]);

  return (
    <div className="min-vh-100 bg-k-surface">
      <header className="sticky-top bg-white border-bottom shadow-sm">
        <div className="container-fluid px-3 px-lg-4">
          <div className="d-flex align-items-center justify-content-between gap-3 py-3">
            <Link className="text-decoration-none d-flex align-items-center gap-2 text-k-primary fw-bold font-headline" to={AUTH_ROUTES.HOME}>
              <div className="rounded-circle bg-k-surface-low d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                <AppIcon name="brand" size={22} />
              </div>
              <span>PadelBooking</span>
            </Link>

            <nav className="d-none d-lg-flex align-items-center gap-4">
              {PUBLIC_SECTIONS.map((item) => (
                <a key={item.href} href={item.href} className="text-decoration-none text-k-primary fw-semibold small">
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4 fw-bold"
                onClick={() => {
                  setAuthModalMode("login");
                  setShowLoginModal(true);
                }}
              >
                Connexion
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>
        {publicDataError ? (
          <div className="container px-4 pt-4">
            <div className="alert alert-warning mb-0">La vitrine affiche actuellement les donnees locales en attendant le backend.</div>
          </div>
        ) : null}

        <section className="position-relative overflow-hidden">
          <div className="position-absolute top-0 start-0 w-100 h-100" style={{ background: "linear-gradient(120deg, rgba(0,35,111,0.92), rgba(0,108,73,0.78))" }} />
          <img src={img.hero} alt="" className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover opacity-25" />
          <div className="container position-relative px-4 py-5 py-lg-6" style={{ zIndex: 1 }}>
            <div className="row align-items-center g-4">
              <div className="col-lg-7 text-white">
                <span className="badge rounded-pill bg-white bg-opacity-25 px-3 py-2 mb-3">Club premium de padel</span>
                <h1 className="display-2 fw-bold font-headline mb-3">La vitrine complete de votre experience padel.</h1>
                <p className="lead text-white-50 mb-4 col-lg-10">
                  Decouvrez les terrains, les services du club, les coachs experts et accedez a la connexion depuis une seule interface publique.
                </p>
                <div className="d-flex flex-wrap gap-3">
                  <a href="#terrains" className="btn btn-light rounded-pill px-4 py-3 fw-bold text-k-primary">
                    Voir les terrains
                  </a>
                  <a href="#coachs" className="btn btn-outline-light rounded-pill px-4 py-3 fw-bold">
                    Explorer les coachs
                  </a>
                </div>
              </div>

              <div className="col-lg-5">
                <div className="bg-white rounded-k-xl shadow-ambient overflow-hidden">
                  <img src={featuredTerrain.image} alt={featuredTerrain.title} className="w-100 object-fit-cover" style={{ height: 280 }} />
                  <div className="p-4">
                    <div className="d-flex flex-wrap gap-2 mb-3">
                      {featuredTerrain.badges.map((badge) => (
                        <span key={badge.label} className={`badge rounded-pill px-3 py-2 ${badge.className}`}>
                          {badge.label}
                        </span>
                      ))}
                    </div>
                    <h2 className="h3 fw-bold text-k-primary mb-2">{featuredTerrain.title}</h2>
                    <p className="text-k-muted mb-3">{featuredTerrain.description}</p>
                    <div className="d-flex align-items-center justify-content-between gap-3">
                      <span className="badge bg-k-surface-low text-k-primary fs-6 px-3 py-2">{featuredTerrain.price}</span>
                      <button type="button" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4 fw-bold" onClick={() => {
                        setAuthModalMode("login");
                        setShowLoginModal(true);
                      }}>
                        Reserver
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="a-propos" className="container px-4 py-5 py-lg-6">
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="bg-white rounded-k-xl shadow-ambient p-4 p-lg-5 h-100">
                <div className="small text-uppercase fw-bold text-k-secondary mb-2">A propos</div>
                <h2 className="display-6 fw-bold text-k-primary mb-3">Un seul ecosysteme pour joueurs, coachs et administration.</h2>
                <p className="text-k-muted mb-0">
                  La plateforme reunit une reservation fluide des terrains, un suivi des cours par les coachs et un pilotage complet du club dans l'espace admin. Tout est pense pour simplifier l'experience sur et hors du terrain.
                </p>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="row g-3">
                {[
                  ["Terrains premium", "Reservation rapide et disponibilites visibles"],
                  ["Coachs certifies", "Cours planifies, profils et specialites claires"],
                  ["Gestion admin", "Reservations, absences, cours et suivi du club"],
                  ["Experience moderne", "Connexion par role et interface harmonisee"],
                ].map(([title, text]) => (
                  <div key={title} className="col-sm-6">
                    <div className="bg-white rounded-4 shadow-ambient p-4 h-100">
                      <div className="fw-bold text-k-primary mb-2">{title}</div>
                      <div className="small text-k-muted">{text}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="terrains" className="container px-4 py-5">
          <div className="d-flex justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="small text-uppercase fw-bold text-k-secondary mb-2">Terrains</div>
              <h2 className="display-6 fw-bold text-k-primary mb-1">Nos terrains d'exception</h2>
              <p className="text-k-muted mb-0">Des espaces de jeu modernes, panoramiques et adaptes aux matchs comme aux cours.</p>
            </div>
          </div>
          <div className="row g-4">
            {otherTerrains.concat(featuredTerrain).map((terrain) => (
              <div key={terrain.id} className="col-lg-4">
                <article className="bg-white rounded-k-xl shadow-ambient overflow-hidden h-100">
                  <img src={terrain.image} alt={terrain.title} className="w-100 object-fit-cover" style={{ height: 240 }} />
                  <div className="p-4">
                    <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                      <h3 className="h4 fw-bold text-k-primary mb-0">{terrain.title}</h3>
                      <span className={`badge rounded-pill px-3 py-2 ${terrainStatusClass(terrain.status)}`}>
                        {terrain.statusLabel}
                      </span>
                    </div>
                    <p className="text-k-muted mb-3">{terrain.caption || terrain.description}</p>
                    <div className="d-flex align-items-center justify-content-between gap-3">
                      <span className="fw-bold text-k-primary">{terrain.price}</span>
                      <button type="button" className="btn btn-outline-primary rounded-pill px-4" onClick={() => {
                        setAuthModalMode("login");
                        setShowLoginModal(true);
                      }}>
                        Voir plus
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </section>

        <section id="services" className="container px-4 py-5">
          <div className="text-center mb-4">
            <div className="small text-uppercase fw-bold text-k-secondary mb-2">Services</div>
            <h2 className="display-6 fw-bold text-k-primary mb-2">Tout ce qu'il faut pour gerer votre pratique</h2>
            <p className="text-k-muted mb-0">Une vitrine inspiree directement des espaces joueur, coach et admin.</p>
          </div>
          <div className="row g-4">
            {PUBLIC_SERVICES.map((service) => (
              <div key={service.title} className="col-lg-4">
                <div className="bg-white rounded-k-xl shadow-ambient p-4 p-lg-5 h-100">
                  <div className="rounded-circle bg-k-surface-low d-flex align-items-center justify-content-center mb-3" style={{ width: 58, height: 58 }}>
                    <AppIcon name={service.icon} size={28} className="text-k-primary" />
                  </div>
                  <h3 className="h4 fw-bold text-k-primary mb-3">{service.title}</h3>
                  <p className="text-k-muted mb-0">{service.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="coachs" className="container px-4 py-5">
          <div className="d-flex justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="small text-uppercase fw-bold text-k-secondary mb-2">Coachs</div>
              <h2 className="display-6 fw-bold text-k-primary mb-1">Des experts pour accompagner votre progression</h2>
              <p className="text-k-muted mb-0">Retrouvez les specialites deja mises en avant dans l'espace joueur.</p>
            </div>
          </div>
          <div className="row g-4">
            {coaches.slice(0, 3).map((coach) => (
              <div key={coach.slug} className="col-lg-4">
                <article className="bg-white rounded-k-xl shadow-ambient overflow-hidden h-100">
                  <img src={coach.photo} alt={coach.name} className="w-100 object-fit-cover" style={{ height: 300 }} />
                  <div className="p-4">
                    <div className="d-flex justify-content-between align-items-start gap-3 mb-2">
                      <h3 className="h4 fw-bold text-k-primary mb-0">{coach.name}</h3>
                      <span className="badge rounded-pill bg-k-surface-low text-k-primary px-3 py-2">{coach.rating}</span>
                    </div>
                    <div className="small fw-semibold text-k-secondary mb-2">{coach.spec}</div>
                    <p className="text-k-muted mb-3">{coach.tagline}</p>
                    <div className="d-flex justify-content-between align-items-center gap-3">
                      <span className="fw-bold text-k-primary">{coach.exp}</span>
                      <button type="button" className="btn btn-outline-primary rounded-pill px-4" onClick={() => {
                        setAuthModalMode("login");
                        setShowLoginModal(true);
                      }}>
                        Voir les cours
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="container px-4 py-5 pb-6">
          <div className="bg-white rounded-k-xl shadow-ambient p-4 p-lg-5">
            <div className="row g-4 align-items-center">
              <div className="col-lg-7">
                <div className="small text-uppercase fw-bold text-k-secondary mb-2">Contact</div>
                <h2 className="display-6 fw-bold text-k-primary mb-3">Visitez le club ou connectez-vous pour reserver.</h2>
                <p className="text-k-muted mb-0">
                  PadelBooking vous accueille pour decouvrir les terrains, rencontrer les coachs et acceder a votre espace selon votre role.
                </p>
              </div>
              <div className="col-lg-5">
                <div className="rounded-4 bg-k-surface-low p-4">
                  <div className="fw-bold text-k-primary mb-2">PadelBooking Tunis</div>
                  <div className="text-k-muted small mb-2">Zone Premium, Tunis, Tunisie</div>
                  <div className="text-k-muted small mb-2">contact@padel-booking.tn</div>
                  <div className="text-k-muted small mb-4">+216 20 000 000</div>
                  <button type="button" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4 fw-bold w-100" onClick={() => {
                    setAuthModalMode("login");
                    setShowLoginModal(true);
                  }}>
                    Se connecter maintenant
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-k-primary text-white mt-5">
        <div className="container px-4 py-5">
          <div className="row g-4 align-items-start">
            <div className="col-lg-4">
              <div className="d-flex align-items-center gap-2 mb-3">
                <div className="rounded-circle bg-white bg-opacity-10 d-flex align-items-center justify-content-center" style={{ width: 42, height: 42 }}>
                  <AppIcon name="brand" size={22} className="text-white" />
                </div>
                <div className="fw-bold font-headline fs-5">PadelBooking</div>
              </div>
              <p className="small text-white-50 mb-0">
                Vitrine publique, reservation de terrains, cours avec coach et gestion complete du club depuis une seule plateforme.
              </p>
            </div>

            <div className="col-sm-6 col-lg-4">
              <div className="text-uppercase small fw-bold text-white-50 mb-3">Navigation</div>
              <div className="d-flex flex-column gap-2">
                {PUBLIC_SECTIONS.map((item) => (
                  <a key={item.href} href={item.href} className="small text-white text-decoration-none">
                    {item.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="col-sm-6 col-lg-4">
              <div className="text-uppercase small fw-bold text-white-50 mb-3">Contact</div>
              <div className="small text-white-50 mb-2">PadelBooking Tunis</div>
              <div className="small text-white-50 mb-2">Zone Premium, Tunis, Tunisie</div>
              <div className="small text-white-50 mb-2">contact@padel-booking.tn</div>
              <div className="small text-white-50">+216 20 000 000</div>
            </div>
          </div>

          <div className="border-top border-white border-opacity-10 mt-4 pt-3 d-flex flex-column flex-lg-row justify-content-between gap-2">
            <div className="small text-white-50">© 2026 PadelBooking. Tous droits reserves.</div>
            <div className="small text-white-50">Experience joueur, coach et admin dans une meme plateforme.</div>
          </div>
        </div>
      </footer>

      {showLoginModal ? (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ background: "rgba(12, 20, 38, 0.45)", zIndex: 1200 }}>
          <div className="card border-0 shadow-ambient rounded-k-xl w-100 overflow-hidden" style={{ maxWidth: authModalMode === "register" ? 720 : 560 }}>
            <div className="card-body p-4 p-md-5 position-relative" style={{ maxHeight: "92vh", overflowY: "auto" }}>
              <button
                type="button"
                className="btn bg-k-surface-low border border-white rounded-circle d-inline-flex align-items-center justify-content-center position-sticky top-0 float-end shadow-sm"
                style={{ width: 48, height: 48 }}
                aria-label="Fermer"
                onClick={() => setShowLoginModal(false)}
              >
                <AppIcon name="close" size={22} className="text-k-primary" />
              </button>
              {authModalMode === "login" ? (
                <>
                  <AuthLoginPanel
                    title="Connexion rapide"
                    subtitle="Accedez a votre espace joueur, coach ou admin depuis la page d'accueil."
                    onSuccess={() => setShowLoginModal(false)}
                    hideRegisterLink
                  />
                  <div className="mt-4 pt-4 border-top">
                    <div className="rounded-4 bg-k-surface-low p-3 p-md-4 text-center">
                      <div className="small text-k-muted mb-2">Pas encore de compte ?</div>
                      <button
                        type="button"
                        className="btn btn-outline-primary rounded-pill px-4 py-2 fw-bold"
                        onClick={() => setAuthModalMode("register")}
                      >
                        Creer un nouveau compte
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <AuthRegisterPanel
                    title="Inscription joueur"
                    subtitle="Créez votre compte joueur directement depuis la page d'accueil."
                    onSuccess={() => setShowLoginModal(false)}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
