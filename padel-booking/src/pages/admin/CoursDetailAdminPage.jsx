import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import { apiRequest } from "../../lib/api";
import { buildFullName, formatDateTime, reservationStatusClass, reservationStatusLabel } from "../../lib/formatters";
import { ADMIN_ROUTES } from "../../router/paths";

function courseStatusLabel(status) {
  return (
    {
      scheduled: "Planifie",
      completed: "Termine",
      cancelled: "Annule",
    }[status] || status
  );
}

export default function CoursDetailAdminPage() {
  const [searchParams] = useSearchParams();
  const courseId = searchParams.get("id");
  const [course, setCourse] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(Boolean(courseId));
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCourseDetails() {
      if (!courseId) {
        setLoading(false);
        return;
      }

      try {
        const [courseResponse, reservationsResponse] = await Promise.all([
          apiRequest(`/api/cours/${courseId}`),
          apiRequest("/api/reservations?type=cours"),
        ]);

        if (!cancelled) {
          setCourse(courseResponse.data);
          setReservations(
            (reservationsResponse.data || []).filter(
              (reservation) => reservation.course?.id === courseId
            )
          );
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

    loadCourseDetails();

    return () => {
      cancelled = true;
    };
  }, [courseId]);

  if (!courseId) {
    return (
      <AdminLayout title="Detail du cours">
        <div className="alert alert-warning rounded-4">
          Aucun cours selectionne. Revenez a la{" "}
          <Link to={ADMIN_ROUTES.COURSES} className="fw-bold text-decoration-none">
            liste des cours
          </Link>
          .
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Detail du cours">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h2 fw-bold text-k-primary mb-1">Detail du cours</h1>
          <p className="text-k-muted mb-0">Planning, coach attribue et joueurs inscrits.</p>
        </div>
        <Link to={ADMIN_ROUTES.COURSES} className="btn btn-outline-primary rounded-pill">
          Retour aux cours
        </Link>
      </div>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {loading ? <div className="text-k-muted">Chargement du cours...</div> : null}
      {!loading && !course ? <div className="alert alert-warning">Cours introuvable.</div> : null}

      {course ? (
        <>
          <div className="row g-4 mb-4">
            <div className="col-lg-4">
              <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
                <h2 className="h6 fw-bold text-uppercase text-k-muted mb-3">Resume</h2>
                <p className="mb-2">
                  <strong>Titre :</strong> {course.title}
                </p>
                <p className="mb-2">
                  <strong>Coach :</strong> {course.coachName || "Non assigne"}
                </p>
                <p className="mb-2">
                  <strong>Terrain :</strong> {course.courtName || "A definir"}
                </p>
                <p className="mb-2">
                  <strong>Niveau :</strong> {course.level || "Tous niveaux"}
                </p>
                <p className="mb-2">
                  <strong>Debut :</strong> {formatDateTime(course.scheduledAt)}
                </p>
                <p className="mb-2">
                  <strong>Duree :</strong> {course.durationMinutes} minutes
                </p>
                <p className="mb-0">
                  <strong>Statut :</strong> {courseStatusLabel(course.status)}
                </p>
              </div>
            </div>
            <div className="col-lg-8">
              <div className="card border-0 shadow-ambient rounded-4 p-4 h-100">
                <h2 className="h6 fw-bold text-uppercase text-k-muted mb-3">Description</h2>
                <p className="text-k-muted mb-0">
                  {course.description || "Aucune description supplementaire pour ce cours."}
                </p>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-ambient rounded-4 overflow-hidden">
            <div className="p-4 border-bottom border-light d-flex justify-content-between align-items-center">
              <div>
                <h2 className="h6 fw-bold mb-0">Participants</h2>
                <p className="small text-k-muted mb-0">{reservations.length} reservation(s) liee(s) a ce cours</p>
              </div>
            </div>
            <div className="table-responsive">
              <table className="table table-borderless align-middle mb-0">
                <thead className="bg-k-surface-low small text-uppercase text-k-muted fw-bold">
                  <tr>
                    <th className="px-4 py-3">Joueur</th>
                    <th className="py-3">Creneau</th>
                    <th className="py-3">Statut</th>
                    <th className="px-4 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((reservation) => (
                    <tr key={reservation.id} className="border-top border-light">
                      <td className="px-4 py-3 fw-bold">{buildFullName(reservation.player)}</td>
                      <td>
                        <div>{formatDateTime(reservation.date)}</div>
                        <div className="small text-k-muted">
                          {reservation.startTime} - {reservation.endTime}
                        </div>
                      </td>
                      <td>
                        <span className={`badge rounded-pill ${reservationStatusClass(reservation.status)}`}>
                          {reservationStatusLabel(reservation.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-k-muted small">{reservation.notes || "-"}</td>
                    </tr>
                  ))}
                  {!loading && reservations.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-4 py-4 text-center text-k-muted">
                        Aucun joueur inscrit sur ce cours pour le moment.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </AdminLayout>
  );
}
