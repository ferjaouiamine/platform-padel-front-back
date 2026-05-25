import { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { apiRequest } from "../../lib/api";
import { buildFullName, formatDate } from "../../lib/formatters";

function absenceClass(status) {
  return status === "approved"
    ? "bg-success bg-opacity-10 text-success"
    : status === "rejected"
      ? "bg-danger bg-opacity-10 text-danger"
      : "bg-warning text-dark";
}

function absenceLabel(status) {
  return (
    {
      approved: "Validee",
      rejected: "Refusee",
      pending: "En attente",
    }[status] || status
  );
}

export default function AbsencesAdminPage() {
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAbsences() {
      try {
        const response = await apiRequest("/api/absences");
        if (!cancelled) {
          setAbsences(response.data || []);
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

    loadAbsences();

    return () => {
      cancelled = true;
    };
  }, []);

  async function updateAbsence(id, status) {
    try {
      const response = await apiRequest(`/api/absences/${id}`, {
        method: "PUT",
        body: { status },
      });
      setAbsences((current) => current.map((absence) => (absence.id === id ? response.data : absence)));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <AdminLayout title="Demandes d'absence">
      <h1 className="h2 fw-bold text-k-primary mb-4">Demandes d'absence</h1>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {loading ? <div className="text-k-muted mb-3">Chargement...</div> : null}
      <div className="row g-3">
        {absences.map((absence) => (
          <div key={absence.id} className="col-md-6 col-xl-4">
            <div className="card border-0 shadow-ambient rounded-4 h-100">
              <div className="card-body">
                <h2 className="h6 fw-bold">{buildFullName(absence.coach)}</h2>
                <p className="small text-k-muted mb-3">
                  {formatDate(absence.startDate)} - {formatDate(absence.endDate)}
                  <br />
                  {absence.reason}
                </p>
                <span className={`badge rounded-pill ${absenceClass(absence.status)}`}>{absenceLabel(absence.status)}</span>
                {absence.status === "pending" ? (
                  <div className="d-flex gap-2 mt-3">
                    <button type="button" className="btn btn-sm btn-success rounded-pill" onClick={() => updateAbsence(absence.id, "approved")}>
                      Valider
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => updateAbsence(absence.id, "rejected")}>
                      Refuser
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
