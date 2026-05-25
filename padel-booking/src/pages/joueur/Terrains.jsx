import { useEffect, useMemo, useState } from "react";
import AppSidebar from "../../components/AppSidebar";
import AppFrame from "../../components/AppFrame";
import AppIcon from "../../components/AppIcon";
import { BOOKING_AREA_NAV } from "../../data/navConfig";
import { apiRequest } from "../../lib/api";
import { formatPricePerHour, terrainStatusLabel } from "../../lib/formatters";

function initialBookingState() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return {
    terrainId: "",
    date: tomorrow.toISOString().slice(0, 10),
    startTime: "18:00",
    endTime: "19:30",
  };
}

export default function ReserverTerrainPage() {
  const [terrains, setTerrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [booking, setBooking] = useState(initialBookingState());
  const [activeTerrain, setActiveTerrain] = useState(null);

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

  const featured = useMemo(() => terrains.find((terrain) => terrain.featured) || terrains[0], [terrains]);
  const others = useMemo(() => terrains.filter((terrain) => terrain.id !== featured?.id), [featured?.id, terrains]);

  function openBookingModal(terrain) {
    setActiveTerrain(terrain);
    setBooking((current) => ({ ...current, terrainId: terrain.id }));
    setSuccessMessage("");
    setError("");
  }

  async function handleBooking(event) {
    event.preventDefault();

    try {
      const response = await apiRequest("/api/reservations", {
        method: "POST",
        body: {
          terrainId: booking.terrainId,
          type: "terrain",
          date: booking.date,
          startTime: booking.startTime,
          endTime: booking.endTime,
        },
      });

      setSuccessMessage(`Reservation creee pour ${response.data.title}.`);
      setActiveTerrain(null);
      setBooking(initialBookingState());
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <AppFrame title="Reserver un terrain">
      <div className="d-flex flex-column flex-grow-1 overflow-hidden min-h-0">
        <div className="d-flex flex-grow-1 overflow-auto min-h-0">
          <AppSidebar navItems={BOOKING_AREA_NAV} brandSubtitle="Club Premium" style={{ paddingTop: "1rem" }} />
          <main className="flex-grow-1 p-4 bg-k-surface" style={{ maxWidth: "100%" }}>
            <header className="mb-4">
              <h1 className="display-5 fw-bold text-k-primary tracking-tight-k">Reserver un terrain</h1>
              <p className="text-k-muted col-lg-8 mb-0">Choisissez votre court, consultez sa disponibilite et envoyez une reservation au club.</p>
            </header>
            {error ? <div className="alert alert-danger">{error}</div> : null}
            {successMessage ? <div className="alert alert-success">{successMessage}</div> : null}
            {loading ? <div className="text-k-muted">Chargement des terrains...</div> : null}

            <div className="row g-4 mb-4">
              {featured ? (
                <div className="col-lg-8">
                  <article className="rounded-k-xl overflow-hidden shadow-ambient position-relative" style={{ minHeight: 400 }}>
                    <img src={featured.image || "/images/terrains/terrain1.jpeg"} alt={featured.name} className="w-100 h-100 object-fit-cover" style={{ minHeight: 400 }} />
                    <div className="position-absolute bottom-0 start-0 w-100 p-4 p-md-5 text-white" style={{ background: "linear-gradient(to top, rgba(0,35,111,0.92), transparent)" }}>
                      <div className="d-flex flex-wrap gap-2 mb-3">
                        {(featured.badges || []).map((badge) => (
                          <span key={badge} className="badge rounded-pill bg-white bg-opacity-25">
                            {badge}
                          </span>
                        ))}
                      </div>
                      <h2 className="h2 fw-bold">{featured.name}</h2>
                      <p className="mb-3 text-white-50 col-lg-10">{featured.description}</p>
                      <div className="d-flex flex-wrap align-items-center gap-3">
                        <span className="badge bg-white text-k-primary fs-6 px-3 py-2">{formatPricePerHour(featured.pricePerHour)}</span>
                        <button type="button" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4 fw-bold" onClick={() => openBookingModal(featured)} disabled={featured.status !== "available"}>
                          {featured.status === "available" ? "Reserver ce terrain" : terrainStatusLabel(featured.status)}
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              ) : null}
              <div className="col-lg-4 d-flex flex-column gap-4">
                {others.map((terrain) => (
                  <article key={terrain.id} className="rounded-k-xl overflow-hidden shadow-ambient flex-grow-1 position-relative" style={{ minHeight: 200 }}>
                    <img src={terrain.image || "/images/terrains/terrain2.webp"} alt={terrain.name} className="w-100 h-100 object-fit-cover position-absolute top-0 start-0" style={{ minHeight: 200 }} />
                    <div className="position-absolute top-0 start-0 m-3">
                      <span className={`badge rounded-pill ${terrain.status === "available" ? "bg-white text-k-secondary border" : "bg-danger bg-opacity-90 text-white"}`}>
                        {terrainStatusLabel(terrain.status)}
                      </span>
                    </div>
                    <div className="position-absolute bottom-0 end-0 m-3">
                      <span className="badge bg-k-primary text-white fs-6">{formatPricePerHour(terrain.pricePerHour)}</span>
                    </div>
                    <div className="position-absolute bottom-0 start-0 w-100 p-3 text-white small" style={{ background: "linear-gradient(to top, rgba(0,35,111,0.88), transparent)" }}>
                      <h3 className="h6 fw-bold mb-1">{terrain.name}</h3>
                      <p className="mb-2 small text-white-50">{terrain.caption}</p>
                      <button type="button" className={`btn btn-sm rounded-pill fw-bold ${terrain.status === "available" ? "btn-light text-k-primary" : "btn-outline-light"}`} disabled={terrain.status !== "available"} onClick={() => openBookingModal(terrain)}>
                        {terrain.status === "available" ? "Reserver ce terrain" : terrainStatusLabel(terrain.status)}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>

      {activeTerrain ? (
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-flex align-items-center justify-content-center p-3" style={{ zIndex: 1050 }}>
          <div className="card rounded-4 shadow-ambient w-100" style={{ maxWidth: 520 }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start mb-4">
                <div>
                  <h2 className="h5 fw-bold mb-1">Reserver {activeTerrain.name}</h2>
                  <p className="small text-k-muted mb-0">Choisissez votre date et votre horaire.</p>
                </div>
                <button
                  type="button"
                  className="btn btn-light rounded-circle d-inline-flex align-items-center justify-content-center p-0 border"
                  style={{ width: 40, height: 40 }}
                  aria-label="Fermer le modal"
                  onClick={() => setActiveTerrain(null)}
                >
                  <AppIcon name="close" size={18} className="text-k-primary" />
                </button>
              </div>
              <form className="row g-3" onSubmit={handleBooking}>
                <div className="col-12">
                  <label className="form-label small text-uppercase text-k-muted">Date</label>
                  <input type="date" className="form-control border-0 bg-k-surface-low rounded-3" value={booking.date} onChange={(event) => setBooking((current) => ({ ...current, date: event.target.value }))} required />
                </div>
                <div className="col-6">
                  <label className="form-label small text-uppercase text-k-muted">Debut</label>
                  <input type="time" className="form-control border-0 bg-k-surface-low rounded-3" value={booking.startTime} onChange={(event) => setBooking((current) => ({ ...current, startTime: event.target.value }))} required />
                </div>
                <div className="col-6">
                  <label className="form-label small text-uppercase text-k-muted">Fin</label>
                  <input type="time" className="form-control border-0 bg-k-surface-low rounded-3" value={booking.endTime} onChange={(event) => setBooking((current) => ({ ...current, endTime: event.target.value }))} required />
                </div>
                <div className="col-12 d-flex justify-content-end gap-2 mt-3">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setActiveTerrain(null)}>
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4">
                    Confirmer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </AppFrame>
  );
}
