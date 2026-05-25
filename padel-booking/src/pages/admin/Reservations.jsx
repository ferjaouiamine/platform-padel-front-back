import { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { img } from "../../data/assets";
import { apiRequest } from "../../lib/api";
import { buildFullName, formatDate, reservationStatusClass, reservationStatusLabel } from "../../lib/formatters";

export default function ReservationsAdminPage() {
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

  const pendingReservations = reservations.filter((reservation) => reservation.status === "pending").length;
  const confirmedReservations = reservations.filter((reservation) => reservation.status === "confirmed").length;
  const occupancyRate = reservations.length ? Math.round((confirmedReservations / reservations.length) * 100) : 0;

  return (
    <AdminLayout title="Gestion des reservations">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h2 className="h2 fw-bold text-k-primary mb-1">Reservations</h2>
          <p className="text-k-muted mb-0">Gerez les demandes de terrain et de cours.</p>
        </div>
      </div>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {loading ? <div className="text-k-muted">Chargement des reservations...</div> : null}
      <div className="row g-3 mb-4">
        {[
          [pendingReservations, "Demandes en attente", "pending_actions"],
          [confirmedReservations, "Confirmees", "check_circle"],
          [`${occupancyRate}%`, "Taux d'occupation", "schedule"],
          [reservations.filter((reservation) => reservation.status === "cancelled").length, "Annulations", "cancel"],
        ].map(([value, label, icon]) => (
          <div key={label} className="col-6 col-xl-3">
            <div className="card border-0 shadow-ambient rounded-4 p-4">
              <span className="material-symbols-outlined text-k-primary mb-2">{icon}</span>
              <p className="small text-k-muted mb-1">{label}</p>
              <p className="h3 fw-bold text-k-primary mb-0">{value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="card border-0 shadow-ambient rounded-4 overflow-hidden">
        <div className="table-responsive">
          <table className="table table-borderless align-middle mb-0">
            <thead className="bg-k-surface-low small text-uppercase text-k-muted fw-bold">
              <tr>
                <th className="px-4 py-3">Joueur</th>
                <th className="py-3">Reservation</th>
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
                      <img src={reservation.player?.avatar || img.adminResa} alt="" width={40} height={40} className="rounded-circle" />
                      <span className="fw-bold text-k-primary">{buildFullName(reservation.player)}</span>
                    </div>
                  </td>
                  <td>
                    <span className="badge bg-k-surface-low text-k-primary rounded-pill">{reservation.title}</span>
                  </td>
                  <td className="small">{formatDate(reservation.date)}</td>
                  <td>
                    <span className={`badge rounded-pill ${reservationStatusClass(reservation.status)}`}>{reservationStatusLabel(reservation.status)}</span>
                  </td>
                  <td className="px-4 text-end">
                    {reservation.status === "pending" ? (
                      <>
                        <button type="button" className="btn btn-success btn-sm rounded-pill me-1" onClick={() => updateStatus(reservation.id, "confirmed")}>
                          Accepter
                        </button>
                        <button type="button" className="btn btn-outline-danger btn-sm rounded-pill" onClick={() => updateStatus(reservation.id, "refused")}>
                          Refuser
                        </button>
                      </>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
