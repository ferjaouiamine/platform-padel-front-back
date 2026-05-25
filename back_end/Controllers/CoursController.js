const Cours = require("../Models/Cours");
const Terrain = require("../Models/Terrain");
const { courseToClient } = require("../utils/serializers");

const ADMIN_ROLES = ["admin", "superadmin"];

async function resolveCourseQuery(req) {
  const query = {};

  if (req.user.role === "coach" && !ADMIN_ROLES.includes(req.user.role)) {
    query.coach = req.user._id;
  }

  if (req.query.coachId) {
    query.coach = req.query.coachId;
  }

  return query;
}

async function getAll(req, res) {
  const query = await resolveCourseQuery(req);
  const courses = await Cours.find(query).populate("coach").populate("terrain").sort({ scheduledAt: 1 });

  return res.json({
    success: true,
    data: courses.map(courseToClient),
  });
}

async function getById(req, res) {
  const course = await Cours.findById(req.params.id).populate("coach").populate("terrain");
  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Cours non trouve",
    });
  }

  return res.json({
    success: true,
    data: courseToClient(course),
  });
}

async function post(req, res) {
  let terrain = null;
  if (req.body.terrainId) {
    terrain = await Terrain.findById(req.body.terrainId);
  }

  const course = await Cours.create({
    coach: req.user.role === "coach" ? req.user._id : req.body.coachId,
    coachName: `${req.user.prenom || ""} ${req.user.nom || ""}`.trim(),
    terrain: terrain?._id,
    courtName: req.body.courtName || terrain?.nom || "",
    titre: req.body.title,
    niveau: req.body.level || "",
    description: req.body.description || "",
    scheduledAt: req.body.scheduledAt,
    dureeMinutes: Number(req.body.durationMinutes || 60),
    statut: req.body.status || "scheduled",
  });

  const populated = await Cours.findById(course._id).populate("coach").populate("terrain");
  return res.status(201).json({
    success: true,
    data: courseToClient(populated),
  });
}

async function put(req, res) {
  const course = await Cours.findById(req.params.id).populate("terrain");
  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Cours non trouve",
    });
  }

  if (!ADMIN_ROLES.includes(req.user.role) && String(course.coach) !== String(req.user._id)) {
    return res.status(403).json({
      success: false,
      message: "Permissions insuffisantes",
    });
  }

  let terrain = course.terrain;
  if (req.body.terrainId) {
    terrain = await Terrain.findById(req.body.terrainId);
    course.terrain = terrain?._id;
  }

  course.titre = req.body.title ?? course.titre;
  course.niveau = req.body.level ?? course.niveau;
  course.description = req.body.description ?? course.description;
  course.scheduledAt = req.body.scheduledAt ?? course.scheduledAt;
  course.dureeMinutes = req.body.durationMinutes ?? course.dureeMinutes;
  course.statut = req.body.status ?? course.statut;
  course.courtName = req.body.courtName ?? terrain?.nom ?? course.courtName;

  await course.save();

  const populated = await Cours.findById(course._id).populate("coach").populate("terrain");
  return res.json({
    success: true,
    data: courseToClient(populated),
  });
}

async function remove(req, res) {
  const course = await Cours.findById(req.params.id);
  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Cours non trouve",
    });
  }

  if (!ADMIN_ROLES.includes(req.user.role) && String(course.coach) !== String(req.user._id)) {
    return res.status(403).json({
      success: false,
      message: "Permissions insuffisantes",
    });
  }

  await course.deleteOne();

  return res.json({
    success: true,
    message: "Cours supprime",
  });
}

module.exports = {
  getAll,
  getById,
  post,
  put,
  remove,
};
