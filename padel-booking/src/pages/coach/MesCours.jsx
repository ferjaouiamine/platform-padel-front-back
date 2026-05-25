import { useEffect, useState } from "react";
import SidebarLayout from "../../layouts/SidebarLayout";
import AppIcon from "../../components/AppIcon";
import ConfirmActionModal from "../../components/ConfirmActionModal";
import { COACH_APP_NAV } from "../../data/navConfig";
import { apiRequest } from "../../lib/api";
import { formatDateTime } from "../../lib/formatters";

const EMPTY_COURSE = {
  title: "",
  courtName: "",
  level: "",
  description: "",
  scheduledAt: "",
  durationMinutes: 60,
};

function levelBadgeClass(level) {
  return (
    {
      Debutant: "bg-info bg-opacity-10 text-info border border-info border-opacity-25",
      Intermediaire: "bg-warning bg-opacity-10 text-warning border border-warning border-opacity-25",
      Avance: "bg-success bg-opacity-10 text-success border border-success border-opacity-25",
    }[level] || "bg-k-surface-low text-k-primary border border-light"
  );
}

export default function CoachCoursPage() {
  const [courses, setCourses] = useState([]);
  const [terrains, setTerrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingCourse, setEditingCourse] = useState(null);
  const [newCourse, setNewCourse] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const [coursesResponse, terrainsResponse] = await Promise.all([
          apiRequest("/api/cours"),
          apiRequest("/api/terrains"),
        ]);

        if (!cancelled) {
          setCourses(coursesResponse.data || []);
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
      setCourses((current) => [...current, response.data]);
      setNewCourse(null);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function saveCourse(event) {
    event.preventDefault();

    try {
      const response = await apiRequest(`/api/cours/${editingCourse.id}`, {
        method: "PUT",
        body: editingCourse,
      });
      setCourses((current) => current.map((course) => (course.id === editingCourse.id ? response.data : course)));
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

  function renderCourseForm(course, onChange, onSubmit, onClose, submitLabel) {
    return (
      <div className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-flex align-items-center justify-content-center" style={{ zIndex: 1050 }}>
        <div className="card rounded-4 shadow-ambient w-100" style={{ maxWidth: 620 }}>
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="h5 fw-bold mb-1">{submitLabel}</h2>
                <p className="small text-k-muted mb-0">Planifiez et gerez vos creneaux de cours.</p>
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
                <label className="form-label small text-uppercase text-k-muted">Titre du cours</label>
                <input name="title" value={course.title} onChange={onChange} className="form-control border-0 bg-k-surface-low rounded-3" required />
              </div>
              <div className="col-md-6">
                <label className="form-label small text-uppercase text-k-muted">Terrain</label>
                <select name="courtName" value={course.courtName} onChange={onChange} className="form-select border-0 bg-k-surface-low rounded-3" required>
                  <option value="">Selectionner</option>
                  {terrains.map((terrain) => (
                    <option key={terrain.id} value={terrain.name}>
                      {terrain.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small text-uppercase text-k-muted">Niveau</label>
                <select name="level" value={course.level} onChange={onChange} className="form-select border-0 bg-k-surface-low rounded-3" required>
                  <option value="">Selectionner</option>
                  <option value="Debutant">Debutant</option>
                  <option value="Intermediaire">Intermediaire</option>
                  <option value="Avance">Avance</option>
                </select>
              </div>
              <div className="col-md-8">
                <label className="form-label small text-uppercase text-k-muted">Date et heure</label>
                <input type="datetime-local" name="scheduledAt" value={course.scheduledAt ? course.scheduledAt.slice(0, 16) : ""} onChange={onChange} className="form-control border-0 bg-k-surface-low rounded-3" required />
              </div>
              <div className="col-md-4">
                <label className="form-label small text-uppercase text-k-muted">Duree (min)</label>
                <input type="number" name="durationMinutes" value={course.durationMinutes} onChange={onChange} className="form-control border-0 bg-k-surface-low rounded-3" min="30" step="30" required />
              </div>
              <div className="col-12">
                <label className="form-label small text-uppercase text-k-muted">Description</label>
                <textarea name="description" value={course.description} onChange={onChange} className="form-control border-0 bg-k-surface-low rounded-3" rows="3" />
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

  return (
    <SidebarLayout title="Gestion des cours (coach)" navItems={COACH_APP_NAV} brandSubtitle="Espace coach">
      <div className="p-4 bg-k-surface flex-grow-1 overflow-auto">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="h3 fw-bold text-k-primary mb-1">Mes cours</h1>
            <p className="text-k-muted mb-0">Planning et seances a venir</p>
          </div>
          <button type="button" className="btn btn-kinetic kinetic-gradient text-white rounded-pill" onClick={() => setNewCourse({ ...EMPTY_COURSE })}>
            + Nouveau creneau
          </button>
        </div>
        {error ? <div className="alert alert-danger">{error}</div> : null}
        {loading ? <div className="text-k-muted">Chargement des cours...</div> : null}
        <div className="row g-3">
          {courses.map((course) => (
            <div key={course.id} className="col-md-6 col-xl-4">
              <div className="card border-0 shadow-ambient rounded-4 h-100">
                <div className="card-body d-flex flex-column h-100">
                  <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                    <div className="flex-grow-1 min-w-0">
                      <span className="badge bg-k-surface-low text-k-primary mb-2 px-3 py-2">{formatDateTime(course.scheduledAt)}</span>
                      <h2 className="h5 fw-bold text-k-primary mb-2">{course.title}</h2>
                      <p className="small text-k-muted mb-0">{course.courtName}</p>
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                      <button
                        type="button"
                        className="btn btn-light rounded-circle shadow-sm"
                        style={{ width: 52, height: 52 }}
                        onClick={() => setEditingCourse({ ...course })}
                        aria-label="Modifier le cours"
                      >
                        <AppIcon name="edit" size={24} className="text-k-primary" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-light rounded-circle shadow-sm"
                        style={{ width: 52, height: 52 }}
                        onClick={() => setCourseToDelete(course)}
                        aria-label="Supprimer le cours"
                      >
                        <AppIcon name="delete" size={24} className="text-danger" />
                      </button>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                    <span className={`badge rounded-pill px-3 py-2 fw-semibold ${levelBadgeClass(course.level)}`}>
                      {course.level || "Tous niveaux"}
                    </span>
                    <span className="badge rounded-pill bg-k-surface-low text-k-muted px-3 py-2">
                      {course.durationMinutes} minutes
                    </span>
                  </div>

                  <div className="rounded-4 bg-k-surface-low p-3 mt-1">
                    <p className="small text-k-primary mb-0 lh-base">{course.description || "Aucune description pour ce cours."}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {editingCourse
        ? renderCourseForm(
            editingCourse,
            (event) =>
              setEditingCourse((current) => ({
                ...current,
                [event.target.name]:
                  event.target.name === "durationMinutes" ? Number(event.target.value) : event.target.value,
              })),
            saveCourse,
            () => setEditingCourse(null),
            "Modifier le cours"
          )
        : null}

      {newCourse
        ? renderCourseForm(
            newCourse,
            (event) =>
              setNewCourse((current) => ({
                ...current,
                [event.target.name]:
                  event.target.name === "durationMinutes" ? Number(event.target.value) : event.target.value,
              })),
            createCourse,
            () => setNewCourse(null),
            "Nouveau creneau"
          )
        : null}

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
    </SidebarLayout>
  );
}
