const Absence = require("../Models/Absence");
const { createNotificationsForRoles, createNotification } = require("../services/notificationService");
const { absenceToClient } = require("../utils/serializers");

const ADMIN_ROLES = ["admin", "superadmin"];

async function getAll(req, res) {
  const query = ADMIN_ROLES.includes(req.user.role) ? {} : { coach: req.user._id };
  const absences = await Absence.find(query).populate("coach").sort({ dateDebut: -1 });

  return res.json({
    success: true,
    data: absences.map(absenceToClient),
  });
}

async function getById(req, res) {
  const absence = await Absence.findById(req.params.id).populate("coach");
  if (!absence) {
    return res.status(404).json({
      success: false,
      message: "Demande d'absence introuvable",
    });
  }

  return res.json({
    success: true,
    data: absenceToClient(absence),
  });
}

async function post(req, res) {
  const absence = await Absence.create({
    coach: req.user.role === "coach" ? req.user._id : req.body.coachId,
    dateDebut: req.body.startDate,
    dateFin: req.body.endDate,
    motif: req.body.reason,
    statut: "pending",
  });

  await createNotificationsForRoles(["admin", "superadmin"], {
    title: "Nouvelle demande d'absence",
    content: `${req.user.prenom || ""} ${req.user.nom || ""}`.trim() + " a soumis une demande d'absence.",
    type: "absence",
    link: "/admin/absences",
  });

  const populated = await Absence.findById(absence._id).populate("coach");
  return res.status(201).json({
    success: true,
    data: absenceToClient(populated),
  });
}

async function put(req, res) {
  const absence = await Absence.findById(req.params.id).populate("coach");
  if (!absence) {
    return res.status(404).json({
      success: false,
      message: "Demande d'absence introuvable",
    });
  }

  const isOwner = String(absence.coach?._id || absence.coach) === String(req.user._id);
  const isAdmin = ADMIN_ROLES.includes(req.user.role);
  if (!isOwner && !isAdmin) {
    return res.status(403).json({
      success: false,
      message: "Permissions insuffisantes",
    });
  }

  if (req.body.startDate) {
    absence.dateDebut = req.body.startDate;
  }
  if (req.body.endDate) {
    absence.dateFin = req.body.endDate;
  }
  if (req.body.reason) {
    absence.motif = req.body.reason;
  }
  if (req.body.status) {
    absence.statut = req.body.status;
  }

  await absence.save();

  if (isAdmin && req.body.status) {
    await createNotification({
      userId: absence.coach._id || absence.coach,
      title: "Mise a jour de votre absence",
      content: `Le statut de votre demande est maintenant ${req.body.status}.`,
      type: "absence",
      link: "/coach/absences",
    });
  }

  return res.json({
    success: true,
    data: absenceToClient(absence),
  });
}

async function remove(req, res) {
  const absence = await Absence.findById(req.params.id);
  if (!absence) {
    return res.status(404).json({
      success: false,
      message: "Demande d'absence introuvable",
    });
  }

  const isOwner = String(absence.coach) === String(req.user._id);
  const isAdmin = ADMIN_ROLES.includes(req.user.role);
  if (!isOwner && !isAdmin) {
    return res.status(403).json({
      success: false,
      message: "Permissions insuffisantes",
    });
  }

  await absence.deleteOne();
  return res.json({
    success: true,
    message: "Demande d'absence supprimee",
  });
}

module.exports = {
  getAll,
  getById,
  post,
  put,
  remove,
};
