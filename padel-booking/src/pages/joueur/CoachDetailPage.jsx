import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppFrame from "../../components/AppFrame";
import AppIcon from "../../components/AppIcon";
import AppSidebar from "../../components/AppSidebar";
import { PLAYER_CLUB_NAV } from "../../data/navConfig";
import { apiRequest } from "../../lib/api";
import { buildFullName, formatDateTime } from "../../lib/formatters";
import { PLAYER_ROUTES } from "../../router/paths";

function formatTimeForReservation(dateValue) {
  const date = new Date(dateValue);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function addMinutes(dateValue, minutesToAdd) {
  const date = new Date(dateValue);
  date.setMinutes(date.getMinutes() + Number(minutesToAdd || 0));
  return date;
}

export default function CoachDetailPage() {
  const { id } = useParams();
  const [coach, setCoach] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [bookingCourseId, setBookingCourseId] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showCoursesModal, setShowCoursesModal] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCoach() {
      try {
        const response = await apiRequest(`/api/users?role=coach&slug=${encodeURIComponent(id)}`);
        if (!cancelled) {
          setCoach(response.data?.[0] || null);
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

    loadCoach();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      if (!coach?.id || !showCoursesModal) {
        return;
      }

      setCoursesLoading(true);
      setError("");

      try {
        const response = await apiRequest(`/api/cours?coachId=${encodeURIComponent(coach.id)}`);
        if (!cancelled) {
          setCourses((response.data || []).filter((course) => course.status === "scheduled"));
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
        }
      } finally {
        if (!cancelled) {
          setCoursesLoading(false);
        }
      }
    }

    loadCourses();

    return () => {
      cancelled = true;
    };
  }, [coach?.id, showCoursesModal]);

  const upcomingCourses = useMemo(
    () =>
      courses
        .filter((course) => course.scheduledAt && new Date(course.scheduledAt).getTime() >= Date.now())
        .sort((first, second) => new Date(first.scheduledAt).getTime() - new Date(second.scheduledAt).getTime()),
    [courses]
  );

  async function reserveCourse(course) {
    setBookingCourseId(course.id);
    setError("");
    setSuccessMessage("");

    try {
      const startDate = new Date(course.scheduledAt);
      const endDate = addMinutes(course.scheduledAt, course.durationMinutes || 60);

      await apiRequest("/api/reservations", {
        method: "POST",
        body: {
          type: "cours",
          courseId: course.id,
          date: startDate.toISOString().slice(0, 10),
          startTime: formatTimeForReservation(startDate),
          endTime: formatTimeForReservation(endDate),
          title: course.title,
        },
      });

      setSuccessMessage(`Cours reserve avec succes: ${course.title}.`);
      setShowCoursesModal(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBookingCourseId("");
    }
  }

  return (
    <AppFrame title={coach ? `Coach - ${buildFullName(coach)}` : "Coach"}>
      <div className="d-flex flex-grow-1 overflow-hidden min-h-0">
        <AppSidebar navItems={PLAYER_CLUB_NAV} />
        <div className="overflow-auto flex-grow-1 bg-k-surface">
          <div className="container py-4 py-lg-5" style={{ maxWidth: "74rem" }}>
            <div className="d-flex justify-content-between align-items-center gap-3 mb-4">
              <div>
                <div className="small text-uppercase fw-bold text-k-muted mb-2">Annuaire coach</div>
                <h1 className="h3 fw-bold text-k-primary mb-0">Detail du coach</h1>
              </div>
              <Link className="btn btn-sm btn-outline-primary rounded-pill px-4" to={PLAYER_ROUTES.COACHES}>
                Retour annuaire
              </Link>
            </div>

            {successMessage ? <div className="alert alert-success border-0 rounded-4">{successMessage}</div> : null}
            {loading ? <div className="text-k-muted">Chargement du profil coach...</div> : null}
            {error ? <div className="alert alert-danger border-0 rounded-4">{error}</div> : null}
            {!loading && !coach ? <div className="alert alert-warning">Coach introuvable.</div> : null}

            {coach ? (
              <>
                <section className="bg-white rounded-k-xl shadow-ambient overflow-hidden mb-4">
                  <div className="row g-0">
                    <div className="col-lg-4 position-relative" style={{ minHeight: 420 }}>
                      <img
                        src={coach.avatar || "/images/coaches/coach1.jpg"}
                        alt={`Portrait de ${buildFullName(coach)}`}
                        className="w-100 h-100 object-fit-cover"
                      />
                    </div>

                    <div className="col-lg-8 p-4 p-md-5">
                      <div className="d-flex flex-wrap gap-2 mb-3">
                        <span className="badge rounded-pill bg-k-secondary text-white px-3 py-2">Coach certifie</span>
                        {coach.specialite ? <span className="badge rounded-pill bg-k-surface-low text-k-primary px-3 py-2">{coach.specialite}</span> : null}
                      </div>

                      <h2 className="display-4 fw-bold text-k-primary mb-2">{buildFullName(coach)}</h2>
                      <p className="lead text-k-muted mb-4">{coach.bio || "Coach disponible pour accompagnement individuel et collectif."}</p>

                      <div className="row g-3 mb-4">
                        <div className="col-md-4">
                          <div className="rounded-4 bg-k-surface-low p-3 h-100">
                            <div className="small text-uppercase fw-bold text-k-muted mb-2">Experience</div>
                            <div className="fw-bold text-k-primary">{coach.experience ? `${coach.experience} ans` : "Disponible"}</div>
                          </div>
                        </div>
                        <div className="col-md-4">
                          <div className="rounded-4 bg-k-surface-low p-3 h-100">
                            <div className="small text-uppercase fw-bold text-k-muted mb-2">Contact</div>
                            <div className="fw-bold text-k-primary text-truncate">{coach.email || "Padel Booking"}</div>
                          </div>
                        </div>
                        <div className="col-md-4">
                          <div className="rounded-4 bg-k-surface-low p-3 h-100">
                            <div className="small text-uppercase fw-bold text-k-muted mb-2">Disponibilite</div>
                            <div className="fw-bold text-k-primary">Cours planifies</div>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex flex-wrap gap-2">
                        <Link to={PLAYER_ROUTES.MESSAGING} state={{ recipient: coach }} className="btn btn-outline-primary rounded-pill px-4 py-3">
                          Message
                        </Link>
                        <button
                          type="button"
                          className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4 py-3 fw-bold"
                          onClick={() => setShowCoursesModal(true)}
                        >
                          Voir les cours
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="row g-4">
                  <div className="col-lg-7">
                    <div className="bg-white rounded-k-xl shadow-ambient p-4 p-md-5 h-100">
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <AppIcon name="school" size={22} className="text-k-primary" />
                        <h3 className="h4 fw-bold text-k-primary mb-0">Cours donnes par le coach</h3>
                      </div>
                      <p className="text-k-muted mb-4">
                        Consultez la liste des cours proposes, leurs horaires et reservez directement celui qui vous convient.
                      </p>

                      <button
                        type="button"
                        className="btn btn-outline-primary rounded-pill px-4"
                        onClick={() => setShowCoursesModal(true)}
                      >
                        Ouvrir la liste des cours
                      </button>
                    </div>
                  </div>

                  <div className="col-lg-5">
                    <div className="bg-white rounded-k-xl shadow-ambient p-4 p-md-5 h-100">
                      <div className="small text-uppercase fw-bold text-k-muted mb-2">Pourquoi choisir ce coach ?</div>
                      <ul className="list-unstyled mb-0 d-flex flex-column gap-3">
                        <li className="d-flex gap-3">
                          <span className="rounded-circle bg-k-surface-low d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 38, height: 38 }}>
                            <AppIcon name="check_circle" size={18} className="text-k-primary" />
                          </span>
                          <span className="text-k-primary">Cours structures avec niveau, horaire et terrain clairs.</span>
                        </li>
                        <li className="d-flex gap-3">
                          <span className="rounded-circle bg-k-surface-low d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 38, height: 38 }}>
                            <AppIcon name="notifications" size={18} className="text-k-primary" />
                          </span>
                          <span className="text-k-primary">Reservation envoyee directement au backend avec notification associee.</span>
                        </li>
                        <li className="d-flex gap-3">
                          <span className="rounded-circle bg-k-surface-low d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 38, height: 38 }}>
                            <AppIcon name="chat_bubble" size={18} className="text-k-primary" />
                          </span>
                          <span className="text-k-primary">Messagerie directe pour poser des questions avant ou apres la reservation.</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </section>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {showCoursesModal ? (
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-flex align-items-center justify-content-center p-3" style={{ zIndex: 1050 }}>
          <div className="card rounded-4 shadow-ambient w-100 border-0" style={{ maxWidth: 880, maxHeight: "90vh" }}>
            <div className="card-body p-0 d-flex flex-column" style={{ minHeight: 420 }}>
              <div className="p-4 p-md-5 border-bottom">
                <div className="d-flex justify-content-between align-items-start gap-3">
                  <div>
                    <h2 className="h3 fw-bold text-k-primary mb-2">Cours de {coach ? buildFullName(coach) : "ce coach"}</h2>
                    <p className="text-k-muted mb-0">Choisissez un cours planifie et reservez-le directement.</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-light rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{ width: 46, height: 46 }}
                    onClick={() => setShowCoursesModal(false)}
                    aria-label="Fermer"
                  >
                    <AppIcon name="close" size={22} className="text-k-primary" />
                  </button>
                </div>
              </div>

              <div className="p-4 p-md-5 overflow-auto">
                {coursesLoading ? <div className="text-k-muted">Chargement des cours...</div> : null}

                {!coursesLoading && upcomingCourses.length === 0 ? (
                  <div className="rounded-4 bg-k-surface-low p-4 text-k-muted">Aucun cours programme pour le moment.</div>
                ) : null}

                <div className="d-flex flex-column gap-3">
                  {upcomingCourses.map((course) => (
                    <div key={course.id} className="rounded-4 border bg-white p-4">
                      <div className="d-flex flex-column flex-lg-row justify-content-between gap-3">
                        <div className="flex-grow-1">
                          <div className="d-flex flex-wrap gap-2 mb-2">
                            <span className="badge rounded-pill bg-k-surface-low text-k-primary px-3 py-2">{course.level || "Tous niveaux"}</span>
                            <span className="badge rounded-pill bg-light text-dark px-3 py-2">{course.durationMinutes || 60} min</span>
                          </div>
                          <h3 className="h5 fw-bold text-k-primary mb-2">{course.title}</h3>
                          <div className="small text-k-muted mb-2">{formatDateTime(course.scheduledAt)}</div>
                          <div className="small text-k-muted mb-3">{course.courtName || "Terrain a definir"}</div>
                          <p className="mb-0 text-k-primary">{course.description || "Cours individuel ou collectif propose par le coach."}</p>
                        </div>

                        <div className="d-flex flex-column justify-content-between align-items-lg-end gap-3" style={{ minWidth: 210 }}>
                          <button
                            type="button"
                            className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4 py-3 fw-bold w-100"
                            onClick={() => reserveCourse(course)}
                            disabled={bookingCourseId === course.id}
                          >
                            {bookingCourseId === course.id ? "Reservation..." : "Reserver ce cours"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </AppFrame>
  );
}
