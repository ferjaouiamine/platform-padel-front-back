import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import AppIcon from "../../components/AppIcon";
import ConfirmActionModal from "../../components/ConfirmActionModal";
import { apiRequest } from "../../lib/api";
import { formatDateTime } from "../../lib/formatters";
import { ADMIN_ROUTES } from "../../router/paths";

const EMPTY_COURSE = {
  title: "",
  coachId: "",
  terrainId: "",
  level: "Intermediaire",
  description: "",
  scheduledAt: "",
  durationMinutes: 60,
  status: "scheduled",
};

function sortCourses(items) {
  return [...items].sort(
    (first, second) => new Date(first.scheduledAt || 0) - new Date(second.scheduledAt || 0)
  );
}

function courseStatusLabel(status) {
  return (
    {
      scheduled: "Planifie",
      completed: "Termine",
      cancelled: "Annule",
    }[status] || status
  );
}

function courseStatusClass(status) {
  return (
    {
      scheduled: "bg-success bg-opacity-10 text-success",
      completed: "bg-k-surface-low text-k-primary",
      cancelled: "bg-danger bg-opacity-10 text-danger",
    }[status] || "bg-light text-dark"
  );
}

function normalizeCourseForm(course) {
  return {
    id: course?.id || "",
    title: course?.title || "",
    coachId: course?.coachId || "",
    terrainId: course?.terrainId || "",
    level: course?.level || "Intermediaire",
    description: course?.description || "",
    scheduledAt: course?.scheduledAt ? course.scheduledAt.slice(0, 16) : "",
    durationMinutes: Number(course?.durationMinutes || 60),
    status: course?.status || "scheduled",
  };
}

function CourseForm({ coaches, course, onChange, onClose, onSubmit, submitLabel, terrains }) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-flex align-items-center justify-content-center"
      style={{ zIndex: 1050 }}
    >
      <div className="card rounded-4 shadow-ambient w-100" style={{ maxWidth: 720 }}>
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="h5 fw-bold mb-1">{submitLabel}</h2>
              <p className="small text-k-muted mb-0">Planifiez les cours et attribuez-les au bon coach.</p>
            </div>
            <button
              type="button"
              className="btn btn-light rounded-circle d-inline-flex align-items-center justify-content-center"
              style={{ width: 44, height: 44 }}
              onClick={onClose}
              aria-label="Fermer"
            >
              <AppIcon name="close" size={21} className="text-k-primary" />
            </button>
          </div>
          <form onSubmit={onSubmit} className="row g-3">
            <div className="col-12">
              <label className="form-label small text-uppercase text-k-muted">Titre</label>
              <input
                name="title"
                value={course.title}
                onChange={onChange}
                className="form-control border-0 bg-k-surface-low rounded-3"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small text-uppercase text-k-muted">Coach</label>
              <select
                name="coachId"
                value={course.coachId}
                onChange={onChange}
                className="form-select border-0 bg-k-surface-low rounded-3"
                required
              >
                <option value="">Selectionner</option>
                {coaches.map((coach) => (
                  <option key={coach.id} value={coach.id}>
                    {coach.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small text-uppercase text-k-muted">Terrain</label>
              <select
                name="terrainId"
                value={course.terrainId}
                onChange={onChange}
                className="form-select border-0 bg-k-surface-low rounded-3"
                required
              >
                <option value="">Selectionner</option>
                {terrains.map((terrain) => (
                  <option key={terrain.id} value={terrain.id}>
                    {terrain.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small text-uppercase text-k-muted">Niveau</label>
              <select
                name="level"
                value={course.level}
                onChange={onChange}
                className="form-select border-0 bg-k-surface-low rounded-3"
                required
              >
                <option value="Debutant">Debutant</option>
                <option value="Intermediaire">Intermediaire</option>
                <option value="Avance">Avance</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small text-uppercase text-k-muted">Statut</label>
              <select
                name="status"
                value={course.status}
                onChange={onChange}
                className="form-select border-0 bg-k-surface-low rounded-3"
              >
                <option value="scheduled">Planifie</option>
                <option value="completed">Termine</option>
                <option value="cancelled">Annule</option>
              </select>
            </div>
            <div className="col-md-8">
              <label className="form-label small text-uppercase text-k-muted">Date et heure</label>
              <input
                type="datetime-local"
                name="scheduledAt"
                value={course.scheduledAt}
                onChange={onChange}
                className="form-control border-0 bg-k-surface-low rounded-3"
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small text-uppercase text-k-muted">Duree</label>
              <input
                type="number"
                name="durationMinutes"
                value={course.durationMinutes}
                onChange={onChange}
                min="30"
                step="30"
                className="form-control border-0 bg-k-surface-low rounded-3"
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label small text-uppercase text-k-muted">Description</label>
              <textarea
                name="description"
                value={course.description}
                onChange={onChange}
                rows="3"
                className="form-control border-0 bg-k-surface-low rounded-3"
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2 mt-3">
              <button type="button" className="btn btn-light rounded-pill px-4" onClick={onClose}>
                Annuler
              </button>
              <button type="submit" className="btn btn-kinetic kinetic-gradient text-white rounded-pill px-4">
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function CoursAdminPage() {
  const [courses, setCourses] = useState([]);
  const [terrains, setTerrains] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingCourse, setEditingCourse] = useState(null);
  const [newCourse, setNewCourse] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const [coursesResponse, terrainsResponse, coachesResponse] = await Promise.all([
          apiRequest("/api/cours"),
          apiRequest("/api/terrains"),
          apiRequest("/api/users?role=coach"),
        ]);

        if (!cancelled) {
          setCourses(sortCourses(coursesResponse.data || []));
          setTerrains(terrainsResponse.data || []);
          setCoaches(coachesResponse.data || []);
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

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  async function createCourse(event) {
    event.preventDefault();

    try {
      const response = await apiRequest("/api/cours", {
        method: "POST",
        body: newCourse,
      });
      setCourses((current) => sortCourses([...current, response.data]));
      setNewCourse(null);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function updateCourse(event) {
    event.preventDefault();

    try {
      const response = await apiRequest(`/api/cours/${editingCourse.id}`, {
        method: "PUT",
        body: editingCourse,
      });
      setCourses((current) =>
        sortCourses(
          current.map((course) => (course.id === editingCourse.id ? response.data : course))
        )
      );
      setEditingCourse(null);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteCourse(courseId) {
    try {
      await apiRequest(`/api/cours/${courseId}`, {
        method: "DELETE",
      });
      setCourses((current) => current.filter((course) => course.id !== courseId));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const todayCourses = courses.filter((course) => {
    if (!course.scheduledAt) {
      return false;
    }

    return new Date(course.scheduledAt).toDateString() === new Date().toDateString();
  }).length;

  return (
    <AdminLayout title="Gestion des cours">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h2 fw-bold text-k-primary mb-1">Cours programmes</h1>
          <p className="text-k-muted mb-0">Planifiez les seances du club pour tous les coachs.</p>
        </div>
        <button
          type="button"
          className="btn btn-kinetic kinetic-gradient text-white rounded-pill"
          onClick={() => setNewCourse({ ...EMPTY_COURSE })}
        >
          + Planifier
        </button>
      </div>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {loading ? <div className="text-k-muted mb-3">Chargement des cours...</div> : null}
      <div className="row g-3 mb-4">
        {[
          [courses.length, "Cours au total"],
          [todayCourses, "Cours aujourd'hui"],
          [courses.filter((course) => course.status === "scheduled").length, "Planifies"],
          [courses.filter((course) => course.status === "completed").length, "Termines"],
        ].map(([value, label]) => (
          <div key={label} className="col-6 col-xl-3">
            <div className="card border-0 shadow-ambient rounded-4 p-4">
              <p className="small text-k-muted text-uppercase fw-bold mb-1">{label}</p>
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
                <th className="px-4 py-3">Cours</th>
                <th className="py-3">Coach</th>
                <th className="py-3">Terrain</th>
                <th className="py-3">Creneau</th>
                <th className="py-3">Statut</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-top border-light">
                  <td className="px-4 py-3">
                    <div className="fw-bold">{course.title}</div>
                    <div className="small text-k-muted">{course.level || "Tous niveaux"}</div>
                  </td>
                  <td>{course.coachName || "Coach non assigne"}</td>
                  <td>{course.courtName || "Terrain a confirmer"}</td>
                  <td>
                    <div className="fw-medium">{formatDateTime(course.scheduledAt)}</div>
                    <div className="small text-k-muted">{course.durationMinutes} minutes</div>
                  </td>
                  <td>
                    <span className={`badge rounded-pill ${courseStatusClass(course.status)}`}>
                      {courseStatusLabel(course.status)}
                    </span>
                  </td>
                  <td className="px-4 text-end">
                    <div className="d-flex justify-content-end gap-2">
                      <Link
                        to={`${ADMIN_ROUTES.COURSE_DETAIL}?id=${encodeURIComponent(course.id)}`}
                        className="btn btn-light rounded-circle d-inline-flex align-items-center justify-content-center"
                        style={{ width: 52, height: 52 }}
                        aria-label="Voir le detail du cours"
                      >
                        <AppIcon name="detail" size={24} className="text-k-primary" />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-light rounded-circle"
                        style={{ width: 52, height: 52 }}
                        onClick={() => setEditingCourse(normalizeCourseForm(course))}
                        aria-label="Modifier le cours"
                      >
                        <AppIcon name="edit" size={24} className="text-k-primary" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-light rounded-circle"
                        style={{ width: 52, height: 52 }}
                        onClick={() => setCourseToDelete(course)}
                        aria-label="Supprimer le cours"
                      >
                        <AppIcon name="delete" size={24} className="text-danger" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && courses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-4 text-center text-k-muted">
                    Aucun cours programme pour le moment.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {editingCourse ? (
        <CourseForm
          coaches={coaches}
          course={editingCourse}
          terrains={terrains}
          submitLabel="Modifier le cours"
          onClose={() => setEditingCourse(null)}
          onChange={(event) =>
            setEditingCourse((current) => ({
              ...current,
              [event.target.name]:
                event.target.name === "durationMinutes"
                  ? Number(event.target.value)
                  : event.target.value,
            }))
          }
          onSubmit={updateCourse}
        />
      ) : null}

      {newCourse ? (
        <CourseForm
          coaches={coaches}
          course={newCourse}
          terrains={terrains}
          submitLabel="Nouveau cours"
          onClose={() => setNewCourse(null)}
          onChange={(event) =>
            setNewCourse((current) => ({
              ...current,
              [event.target.name]:
                event.target.name === "durationMinutes"
                  ? Number(event.target.value)
                  : event.target.value,
            }))
          }
          onSubmit={createCourse}
        />
      ) : null}

      {courseToDelete ? (
        <ConfirmActionModal
          title="Supprimer le cours"
          description={`Confirmer la suppression du cours ${courseToDelete.title}.`}
          confirmLabel="Supprimer"
          iconName="delete"
          onCancel={() => setCourseToDelete(null)}
          onConfirm={async () => {
            await deleteCourse(courseToDelete.id);
            setCourseToDelete(null);
          }}
        />
      ) : null}
    </AdminLayout>
  );
}
