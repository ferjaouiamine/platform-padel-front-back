import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SidebarLayout from "../../layouts/SidebarLayout";
import { COACH_APP_NAV } from "../../data/navConfig";
import { img } from "../../data/assets";
import { apiRequest } from "../../lib/api";
import { buildFullName, formatDate, reservationStatusClass, reservationStatusLabel } from "../../lib/formatters";
import { COACH_ROUTES } from "../../router/paths";

export default function MesReservations() {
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

  async function updateStatus(id, status) {
    try {
      const response = await apiRequest(`/api/reservations/${id}`, {
        method: "PUT",
        body: { status },
      });
      setReservations((current) => current.map((reservation) => (reservation.id === id ? response.data : reservation)));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <SidebarLayout title="Mes reservations" navItems={COACH_APP_NAV} brandSubtitle="Espace coach">
      <div className="p-4 p-lg-5 bg-k-surface flex-grow-1">
        <header className="mb-4">
          <h1 className="h3 fw-bold text-k-primary mb-2">Mes reservations</h1>
          <p className="text-k-muted mb-0">Gerez vos seances a venir et les demandes de joueurs.</p>
        </header>
        {error ? <div className="alert alert-danger">{error}</div> : null}
        {loading ? <div className="text-k-muted">Chargement des reservations...</div> : null}
        <div className="card border-0 shadow-ambient rounded-4 overflow-hidden">
          <div className="table-responsive">
            <table className="table table-borderless align-middle mb-0">
              <thead className="bg-k-surface-low small text-uppercase text-k-muted fw-bold">
                <tr>
                  <th className="px-4 py-3">Joueur</th>
                  <th className="py-3">Seance</th>
                  <th className="py-3">Date</th>
                  <th className="py-3">Statut</th>
                  <th className="px-4 py-3 text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((reservation) => (
                  <tr key={reservation.id} className="border-top border-light">
                    <td className="px-4 py-3">
                      <div className="d-flex align-items-center gap-2">
                        <img src={reservation.player?.avatar || img.coachAvatar} alt="" width={40} height={40} className="rounded-circle" />
                        <span className="fw-bold text-k-primary">{buildFullName(reservation.player)}</span>
                      </div>
                    </td>
                    <td>{reservation.title}</td>
                    <td>
                      {formatDate(reservation.date)}
                      <div className="small text-k-muted">
                        {reservation.startTime} - {reservation.endTime}
                      </div>
                    </td>
                    <td>
                      <span className={`badge rounded-pill ${reservationStatusClass(reservation.status)}`}>{reservationStatusLabel(reservation.status)}</span>
                    </td>
                    <td className="px-4 text-end">
                      <div className="d-flex justify-content-end gap-2">
                        {reservation.player?.id ? (
                          <Link
                            to={COACH_ROUTES.MESSAGING}
                            state={{ recipient: reservation.player }}
                            className="btn btn-outline-primary btn-sm rounded-pill"
                          >
                            Contacter
                          </Link>
                        ) : null}
                        {reservation.status === "pending" ? (
                          <>
                          <button type="button" className="btn btn-success btn-sm rounded-pill" onClick={() => updateStatus(reservation.id, "confirmed")}>
                            Accepter
                          </button>
                          <button type="button" className="btn btn-outline-danger btn-sm rounded-pill" onClick={() => updateStatus(reservation.id, "refused")}>
                            Refuser
                          </button>
                          </>
                        ) : (
                          <span className="small text-k-muted align-self-center">Traitee</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && reservations.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-4 py-4 text-center text-k-muted">
                      Aucune reservation de cours pour le moment.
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
