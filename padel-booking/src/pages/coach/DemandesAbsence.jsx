import { useEffect, useMemo, useState } from "react";
import SidebarLayout from "../../layouts/SidebarLayout";
import AppIcon from "../../components/AppIcon";
import { COACH_APP_NAV } from "../../data/navConfig";
import { apiRequest } from "../../lib/api";
import { formatDate, reservationStatusClass } from "../../lib/formatters";

const EMPTY_ABSENCE = {
  startDate: "",
  endDate: "",
  reason: "",
};

function absenceClass(status) {
  return reservationStatusClass(
    status === "approved" ? "confirmed" : status === "rejected" ? "refused" : "pending"
  );
}

function absenceLabel(status) {
  return (
    {
      pending: "En attente",
      approved: "Approuvee",
      rejected: "Refusee",
    }[status] || status
  );
}

function absenceTone(status) {
  return (
    {
      pending: "bg-warning bg-opacity-10 border-warning border-opacity-25",
      approved: "bg-success bg-opacity-10 border-success border-opacity-25",
      rejected: "bg-danger bg-opacity-10 border-danger border-opacity-25",
    }[status] || "bg-k-surface-low border-light"
  );
}

export default function CoachDemandesAbsencePage() {
  const [absences, setAbsences] = useState([]);
  const [form, setForm] = useState(EMPTY_ABSENCE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);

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

  const cards = useMemo(
    () => ({
      total: absences.length,
      pending: absences.filter((absence) => absence.status === "pending").length,
      approved: absences.filter((absence) => absence.status === "approved").length,
      rejected: absences.filter((absence) => absence.status === "rejected").length,
    }),
    [absences]
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const response = await apiRequest("/api/absences", {
        method: "POST",
        body: form,
      });
      setAbsences((current) => [response.data, ...current]);
      setForm(EMPTY_ABSENCE);
      setShowModal(false);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <SidebarLayout title="Demandes d'absence" navItems={COACH_APP_NAV} brandSubtitle="Espace coach">
      <div className="p-4 p-lg-5 bg-k-surface flex-grow-1 overflow-auto">
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
          <div>
            <h1 className="h3 fw-bold text-k-primary mb-1">Demandes d'absence</h1>
            <p className="text-k-muted mb-0">Suivez vos demandes et ajoutez un nouveau justificatif depuis un espace plus clair.</p>
          </div>
          <button
            type="button"
            className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4 py-3 fw-bold"
            onClick={() => {
              setError("");
              setShowModal(true);
            }}
          >
            + Ajouter une demande
          </button>
        </div>

        {error ? <div className="alert alert-danger">{error}</div> : null}

        <div className="row g-3 mb-4">
          {[
            [cards.total, "Demandes au total"],
            [cards.pending, "En attente"],
            [cards.approved, "Approuvees"],
            [cards.rejected, "Refusees"],
          ].map(([value, label]) => (
            <div key={label} className="col-6 col-xl-3">
              <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
                <p className="small text-k-muted text-uppercase fw-bold mb-1">{label}</p>
                <p className="h3 fw-bold text-k-primary mb-0">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card border-0 shadow-ambient rounded-4 overflow-hidden">
          <div className="p-4 border-bottom border-light d-flex justify-content-between align-items-center gap-3">
            <div>
              <h2 className="h5 fw-bold text-k-primary mb-1">Liste des demandes</h2>
              <p className="small text-k-muted mb-0">Toutes vos demandes d'absence apparaissent ici.</p>
            </div>
            <span className="badge rounded-pill bg-k-surface-low text-k-primary px-3 py-2 fw-semibold">
              {cards.total} element{cards.total > 1 ? "s" : ""}
            </span>
          </div>

          <div className="p-3 p-md-4 d-flex flex-column gap-3">
            {loading ? <div className="text-k-muted px-2 py-3">Chargement des demandes...</div> : null}

            {!loading &&
              absences.map((absence) => (
                <article
                  key={absence.id}
                  className={`rounded-4 border p-3 p-md-4 ${absenceTone(absence.status)}`}
                >
                  <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
                    <div className="flex-grow-1">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                        <span className="badge rounded-pill bg-white text-k-primary px-3 py-2 fw-semibold border">
                          {formatDate(absence.startDate)} - {formatDate(absence.endDate)}
                        </span>
                        <span className={`badge rounded-pill px-3 py-2 ${absenceClass(absence.status)}`}>
                          {absenceLabel(absence.status)}
                        </span>
                      </div>
                      <h3 className="h6 fw-bold text-k-primary mb-2">Motif de la demande</h3>
                      <p className="mb-0 text-k-primary small lh-base">
                        {absence.reason || "Aucun motif saisi."}
                      </p>
                    </div>
                    <div className="d-flex align-items-start justify-content-md-end">
                      <div className="rounded-circle bg-white d-flex align-items-center justify-content-center shadow-sm" style={{ width: 48, height: 48 }}>
                        <AppIcon name="event_busy" size={24} className="text-k-primary" />
                      </div>
                    </div>
                  </div>
                </article>
              ))}

            {!loading && absences.length === 0 ? (
              <div className="text-center text-k-muted py-5">
                Aucune demande d'absence pour le moment.
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {showModal ? (
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-flex align-items-center justify-content-center p-3" style={{ zIndex: 1050 }}>
          <div className="card rounded-4 shadow-ambient w-100" style={{ maxWidth: 620 }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h2 className="h5 fw-bold text-k-primary mb-1">Ajouter une demande</h2>
                  <p className="small text-k-muted mb-0">Selectionnez votre periode et decrivez le motif.</p>
                </div>
                <button
                  type="button"
                  className="btn btn-light rounded-circle d-inline-flex align-items-center justify-content-center"
                  style={{ width: 44, height: 44 }}
                  onClick={() => setShowModal(false)}
                  aria-label="Fermer"
                >
                  <AppIcon name="close" size={21} className="text-k-primary" />
                </button>
              </div>

              <form className="row g-3" onSubmit={handleSubmit}>
                <div className="col-md-6">
                  <label className="form-label small text-uppercase text-k-muted">Date debut</label>
                  <input
                    type="date"
                    className="form-control border-0 bg-k-surface-low rounded-3"
                    value={form.startDate}
                    onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-uppercase text-k-muted">Date fin</label>
                  <input
                    type="date"
                    className="form-control border-0 bg-k-surface-low rounded-3"
                    value={form.endDate}
                    onChange={(event) => setForm((current) => ({ ...current, endDate: event.target.value }))}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small text-uppercase text-k-muted">Motif</label>
                  <textarea
                    className="form-control border-0 bg-k-surface-low rounded-3"
                    rows="5"
                    value={form.reason}
                    onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))}
                    required
                  />
                </div>
                <div className="col-12 d-flex justify-content-end gap-2 mt-3">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowModal(false)}>
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4 fw-bold">
                    Envoyer la demande
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </SidebarLayout>
  );
}
