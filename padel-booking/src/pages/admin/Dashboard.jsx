import { useEffect, useMemo, useState } from "react";
import { Line, Pie } from "react-chartjs-2";
import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import AdminLayout from "../../layouts/AdminLayout";
import { apiRequest } from "../../lib/api";
import { formatCurrency, formatDate, reservationStatusClass, reservationStatusLabel } from "../../lib/formatters";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend);

const CHART_FILTERS = [
  { id: "week", label: "Semaine" },
  { id: "month", label: "Mois" },
];

function startOfDay(date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function getReservationDate(reservation) {
  return new Date(reservation.date || reservation.createdAt);
}

function buildWeekChart(reservations) {
  const today = startOfDay(new Date());
  const buckets = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));

    return {
      label: date.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "").toUpperCase(),
      date,
      value: 0,
    };
  });

  reservations.forEach((reservation) => {
    const date = startOfDay(getReservationDate(reservation));
    const bucket = buckets.find((entry) => entry.date.getTime() === date.getTime());
    if (bucket) {
      bucket.value += 1;
    }
  });

  return buckets.map(({ label, value }) => ({ label, value }));
}

function buildMonthChart(reservations) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const labels = ["S1", "S2", "S3", "S4", "S5"];
  const buckets = labels.map((label) => ({ label, value: 0 }));

  reservations.forEach((reservation) => {
    const date = getReservationDate(reservation);
    if (date.getFullYear() !== year || date.getMonth() !== month) {
      return;
    }

    const weekIndex = Math.min(4, Math.floor((date.getDate() - 1) / 7));
    buckets[weekIndex].value += 1;
  });

  return buckets;
}

function buildVolumeSeries(reservations, filter) {
  if (filter === "month") {
    return buildMonthChart(reservations);
  }

  return buildWeekChart(reservations);
}

function buildLineChartData(series) {
  return {
    labels: series.map((entry) => entry.label),
    datasets: [
      {
        label: "Reservations",
        data: series.map((entry) => entry.value),
        fill: true,
        backgroundColor: "rgba(11, 95, 215, 0.14)",
        borderColor: "rgb(11, 95, 215)",
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: "rgb(11, 95, 215)",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        tension: 0.35,
      },
    ],
  };
}

function buildPieChartData(occupiedSlots, availableSlots) {
  return {
    labels: ["Occupe", "Disponible"],
    datasets: [
      {
        data: [occupiedSlots, availableSlots],
        backgroundColor: ["rgb(11, 95, 215)", "rgba(5, 148, 112, 0.85)"],
        borderColor: ["rgb(255,255,255)", "rgb(255,255,255)"],
        borderWidth: 2,
      },
    ],
  };
}

const lineOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  scales: {
    x: {
      grid: {
        display: false,
      },
      ticks: {
        color: "#5c6472",
        font: {
          weight: "600",
        },
      },
    },
    y: {
      beginAtZero: true,
      ticks: {
        precision: 0,
        color: "#5c6472",
      },
      grid: {
        color: "rgba(19, 41, 80, 0.08)",
      },
    },
  },
};

const pieOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "bottom",
      labels: {
        usePointStyle: true,
        boxWidth: 10,
        color: "#16325c",
      },
    },
  },
};

export default function DashboardAdminPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chartFilter, setChartFilter] = useState("week");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const response = await apiRequest("/api/dashboard/admin");
        if (!cancelled) {
          setDashboard(response.data);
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

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const cards = dashboard?.cards || {};
  const occupancyBreakdown = dashboard?.occupancyBreakdown || {};

  const volumeSeries = useMemo(
    () => buildVolumeSeries(dashboard?.reservationCharts || [], chartFilter),
    [dashboard?.reservationCharts, chartFilter]
  );

  const lineChartData = useMemo(() => buildLineChartData(volumeSeries), [volumeSeries]);
  const pieChartData = useMemo(
    () => buildPieChartData(occupancyBreakdown.occupiedSlots || 0, occupancyBreakdown.availableSlots || 0),
    [occupancyBreakdown.availableSlots, occupancyBreakdown.occupiedSlots]
  );

  return (
    <AdminLayout title="Dashboard admin">
      <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
        <div>
          <h2 className="h2 fw-bold text-k-primary tracking-tight-k mb-1">Vue d'ensemble</h2>
          <p className="text-k-muted mb-0">Activite en temps reel du club et dernieres reservations.</p>
        </div>
      </div>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {loading ? <div className="text-k-muted">Chargement du dashboard...</div> : null}

      <div className="row g-4 mb-4">
        {[
          { label: "Reservations", value: cards.totalReservations || 0, hint: `${cards.pendingReservations || 0} en attente`, icon: "book_online" },
          { label: "Joueurs actifs", value: cards.activePlayers || 0, hint: "Base clients", icon: "person" },
          { label: "Coachs", value: cards.coaches || 0, hint: `${cards.weeklyLessons || 0} cours`, icon: "workspace_premium" },
          { label: "Revenus", value: formatCurrency(cards.monthlyRevenue || 0), hint: `${cards.occupancyRate || 0}% occupation`, icon: "payments" },
        ].map((item) => (
          <div key={item.label} className="col-sm-6 col-xl-3">
            <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
              <div className="d-flex justify-content-between mb-3">
                <div className="p-3 rounded-4 bg-k-surface-low text-k-primary">
                  <span className="material-symbols-outlined">{item.icon}</span>
                </div>
              </div>
              <p className="small text-k-muted fw-semibold mb-1">{item.label}</p>
              <p className="h2 fw-bold mb-1">{item.value}</p>
              <p className="small text-k-muted mb-0">{item.hint}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
              <div>
                <h3 className="h5 fw-bold mb-1">Volume des reservations</h3>
                <p className="small text-k-muted mb-0">Tendance des reservations sur la semaine ou sur le mois.</p>
              </div>
              <div className="d-inline-flex align-items-center rounded-pill bg-k-surface-low p-1">
                {CHART_FILTERS.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    className={`btn rounded-pill px-3 py-2 small fw-semibold ${
                      chartFilter === filter.id ? "btn-kinetic kinetic-gradient text-white" : "btn-link text-k-primary text-decoration-none"
                    }`}
                    onClick={() => setChartFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ height: 280 }}>
              <Line data={lineChartData} options={lineOptions} />
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
            <h3 className="h5 fw-bold mb-1">Occupation</h3>
            <p className="small text-k-muted mb-4">Repartition des creneaux confirms de la journee.</p>
            <div style={{ height: 240 }}>
              <Pie data={pieChartData} options={pieOptions} />
            </div>
            <div className="pt-3 text-center">
              <div className="display-5 fw-bold text-k-primary">{cards.occupancyRate || 0}%</div>
              <div className="small text-k-muted">
                {occupancyBreakdown.occupiedSlots || 0} occupes / {occupancyBreakdown.capacity || 0} creneaux
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-ambient rounded-4 overflow-hidden">
        <div className="p-4 border-bottom border-light">
          <h3 className="h6 fw-bold mb-0">Dernieres reservations</h3>
        </div>
        <div className="table-responsive">
          <table className="table table-borderless align-middle mb-0">
            <thead className="bg-k-surface-low small text-uppercase text-k-muted fw-bold">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="py-3">Reservation</th>
                <th className="py-3">Date</th>
                <th className="py-3">Statut</th>
              </tr>
            </thead>
            <tbody>
              {(dashboard?.recentReservations || []).map((reservation) => (
                <tr key={reservation.id} className="border-top border-light">
                  <td className="px-4 py-3 fw-bold">{reservation.player?.fullName || "Client"}</td>
                  <td>{reservation.title}</td>
                  <td>{formatDate(reservation.date)}</td>
                  <td>
                    <span className={`badge rounded-pill ${reservationStatusClass(reservation.status)}`}>{reservationStatusLabel(reservation.status)}</span>
                  </td>
                </tr>
              ))}
              {!loading && !(dashboard?.recentReservations || []).length ? (
                <tr>
                  <td colSpan="4" className="px-4 py-4 text-center text-k-muted">
                    Aucune reservation recente.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
