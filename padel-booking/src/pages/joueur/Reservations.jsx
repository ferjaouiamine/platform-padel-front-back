import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SidebarLayout from "../../layouts/SidebarLayout";
import { PLAYER_CLUB_NAV } from "../../data/navConfig";
import { img } from "../../data/assets";
import { apiRequest } from "../../lib/api";
import { formatDate, reservationStatusClass, reservationStatusLabel } from "../../lib/formatters";
import { PLAYER_ROUTES } from "../../router/paths";

export default function MesReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadReservations() {
      try {
        const response = await apiRequest("/api/reservations");
        if (!cancelled) {
          setReservations(response.data || []);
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

    loadReservations();

    return () => {
      cancelled = true;
    };
  }, []);

  async function cancelReservation(reservationId) {
    try {
      const response = await apiRequest(`/api/reservations/${reservationId}`, {
        method: "PUT",
        body: { status: "cancelled" },
      });

      setReservations((current) => current.map((reservation) => (reservation.id === reservationId ? response.data : reservation)));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <SidebarLayout title="Mes reservations" navItems={PLAYER_CLUB_NAV}>
      <header className="glass-header-bar px-3 px-md-4 py-3 d-flex justify-content-between align-items-center sticky-top border-bottom">
        <h1 className="h5 mb-0 fw-bold text-k-primary">Mes reservations</h1>
      </header>
      <div className="p-4 p-lg-5 bg-k-surface flex-grow-1">
        <div className="mb-4">
          <h2 className="h1 fw-bold text-k-primary tracking-tight-k">Vos creneaux</h2>
          <p className="text-k-muted col-lg-8 mb-0">Retrouvez vos reservations de terrains et de cours. Les statuts sont mis a jour automatiquement.</p>
        </div>
        {error ? <div className="alert alert-danger">{error}</div> : null}
        {loading ? <div className="text-k-muted">Chargement des reservations...</div> : null}
        <div className="card border-0 shadow-ambient overflow-hidden rounded-3">
          <div className="table-responsive">
            <table className="table table-borderless align-middle mb-0">
              <thead className="bg-k-surface-low">
                <tr className="small text-uppercase text-k-muted fw-bold">
                  <th className="px-4 py-3">Terrain / cours</th>
                  <th className="py-3">Date</th>
                  <th className="py-3">Type</th>
                  <th className="py-3 text-center">Statut</th>
                  <th className="px-4 py-3 text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((reservation) => (
                  <tr key={reservation.id} className="border-top border-light">
                    <td className="px-4 py-3">
                      <div className="d-flex align-items-center gap-2">
                        <img src={reservation.terrain?.image || img.terrainThumb} alt="" width={40} height={40} className="rounded-3 object-fit-cover" />
                        <div>
                          <div className="fw-bold">{reservation.title}</div>
                          <div className="small text-k-muted">{reservation.coach?.fullName || "Padel Booking"}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="fw-medium">{formatDate(reservation.date)}</div>
                      <div className="small text-k-muted">
                        {reservation.startTime} - {reservation.endTime}
                      </div>
                    </td>
                    <td>
                      <span className="badge rounded-pill text-bg-light text-dark">{reservation.type === "cours" ? "Cours" : "Terrain"}</span>
                    </td>
                    <td className="text-center">
                      <span className={`badge rounded-pill ${reservationStatusClass(reservation.status)}`}>{reservationStatusLabel(reservation.status)}</span>
                    </td>
                    <td className="px-4 text-end">
                      <div className="d-flex justify-content-end gap-2">
                        {reservation.coach?.id ? (
                          <Link
                            to={PLAYER_ROUTES.MESSAGING}
                            state={{ recipient: reservation.coach }}
                            className="btn btn-outline-primary btn-sm rounded-pill px-3"
                          >
                            Contacter
                          </Link>
                        ) : null}
                        {reservation.status !== "cancelled" ? (
                          <button type="button" className="btn btn-outline-danger btn-sm rounded-pill px-3" onClick={() => cancelReservation(reservation.id)}>
                            Annuler
                          </button>
                        ) : (
                          <span className="small text-k-muted align-self-center">Archivee</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && reservations.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-4 py-4 text-center text-k-muted">
                      Aucune reservation pour le moment.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
