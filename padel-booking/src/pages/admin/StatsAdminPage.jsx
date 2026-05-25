import { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { apiRequest } from "../../lib/api";
import { formatCurrency } from "../../lib/formatters";

function buildStatusCards(reservations) {
  return [
    {
      label: "Reservations / mois",
      value: reservations.length,
      hint: `${reservations.filter((reservation) => reservation.status === "pending").length} en attente`,
    },
    {
      label: "Revenus estimes",
      value: formatCurrency(
        reservations
          .filter((reservation) => reservation.status === "confirmed")
          .reduce((total, reservation) => total + Number(reservation.terrain?.pricePerHour || 0), 0)
      ),
      hint: "Base sur les reservations confirmees",
    },
    {
      label: "Taux de confirmation",
      value: `${reservations.length ? Math.round((reservations.filter((reservation) => reservation.status === "confirmed").length / reservations.length) * 100) : 0}%`,
      hint: "Reservations confirmees",
    },
    {
      label: "Cours planifies",
      value: `${reservations.filter((reservation) => reservation.type === "cours").length}`,
      hint: "Inclus dans l'activite globale",
    },
  ];
}

export default function StatsAdminPage() {
  const [dashboard, setDashboard] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [terrains, setTerrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      try {
        const [dashboardResponse, reservationsResponse, terrainsResponse] = await Promise.all([
          apiRequest("/api/dashboard/admin"),
          apiRequest("/api/reservations"),
          apiRequest("/api/terrains"),
        ]);

        if (!cancelled) {
          setDashboard(dashboardResponse.data);
          setReservations(reservationsResponse.data || []);
          setTerrains(terrainsResponse.data || []);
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

    loadStats();

    return () => {
      cancelled = true;
    };
  }, []);

  const cards = buildStatusCards(reservations);
  const reservationStatuses = [
    ["Confirmees", reservations.filter((reservation) => reservation.status === "confirmed").length, "bg-success"],
    ["En attente", reservations.filter((reservation) => reservation.status === "pending").length, "bg-warning"],
    ["Refusees", reservations.filter((reservation) => reservation.status === "refused").length, "bg-danger"],
    ["Annulees", reservations.filter((reservation) => reservation.status === "cancelled").length, "bg-secondary"],
  ];
  const terrainStatuses = [
    ["Disponibles", terrains.filter((terrain) => terrain.status === "available").length],
    ["Maintenance", terrains.filter((terrain) => terrain.status === "maintenance").length],
    ["Occupes", terrains.filter((terrain) => terrain.status === "busy").length],
  ];

  return (
    <AdminLayout title="Statistiques globales">
      <div className="mb-4">
        <h1 className="h2 fw-bold text-k-primary mb-1">Statistiques globales</h1>
        <p className="text-k-muted mb-0">Indicateurs reels du club a partir des reservations, terrains et cours.</p>
      </div>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {loading ? <div className="text-k-muted mb-3">Chargement des statistiques...</div> : null}
      <div className="row g-4 mb-4">
        {cards.map((card) => (
          <div key={card.label} className="col-sm-6 col-xl-3">
            <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
              <p className="small text-k-muted mb-1">{card.label}</p>
              <p className="h3 fw-bold text-k-primary mb-0">{card.value}</p>
              <span className="small text-success fw-bold">{card.hint}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
            <h2 className="h5 fw-bold mb-4">Evolution recente des reservations</h2>
            <div className="d-flex align-items-end gap-2" style={{ height: 220 }}>
              {(dashboard?.reservationVolume || []).map((entry) => (
                <div key={entry.label} className="flex-fill d-flex flex-column justify-content-end h-100 align-items-center">
                  <div
                    className="w-100 rounded-top-pill bg-k-primary bg-opacity-25"
                    style={{ height: `${Math.max(entry.value * 18, 12)}px`, minHeight: 12 }}
                  />
                  <span className="small text-k-muted mt-2">{entry.label}</span>
                </div>
              ))}
            </div>
            <p className="small text-k-muted mt-3 mb-0">Serie automatique des 7 derniers jours.</p>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
            <h2 className="h5 fw-bold mb-4">Repartition des statuts</h2>
            <div className="d-flex flex-column gap-3">
              {reservationStatuses.map(([label, value, cssClass]) => (
                <div key={label}>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                  <div className="progress" style={{ height: 8 }}>
                    <div
                      className={`progress-bar ${cssClass}`}
                      style={{ width: `${reservations.length ? Math.round((value / reservations.length) * 100) : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mt-1">
        <div className="col-lg-6">
          <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
            <h2 className="h5 fw-bold mb-3">Occupation des terrains</h2>
            <div className="d-flex flex-column gap-3">
              {terrainStatuses.map(([label, value]) => (
                <div key={label} className="d-flex justify-content-between border-bottom border-light pb-2">
                  <span className="text-k-muted">{label}</span>
                  <strong className="text-k-primary">{value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
            <h2 className="h5 fw-bold mb-3">Synthese dashboard</h2>
            <div className="d-flex flex-column gap-3">
              <div className="d-flex justify-content-between">
                <span className="text-k-muted">Joueurs actifs</span>
                <strong>{dashboard?.cards?.activePlayers || 0}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-k-muted">Coachs actifs</span>
                <strong>{dashboard?.cards?.coaches || 0}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-k-muted">Terrains</span>
                <strong>{dashboard?.cards?.terrains || terrains.length}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-k-muted">Occupation aujourd'hui</span>
                <strong>{dashboard?.cards?.occupancyRate || 0}%</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
