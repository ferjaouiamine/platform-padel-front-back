const Cours = require("../Models/Cours");
const Reservation = require("../Models/Reservation");
const Terrain = require("../Models/Terrain");
const { createNotification, createNotificationsForRoles } = require("../services/notificationService");
const { reservationToClient } = require("../utils/serializers");

const ADMIN_ROLES = ["admin", "superadmin"];

function baseReservationQuery(user, scope) {
  if (ADMIN_ROLES.includes(user.role)) {
    if (scope === "coach") {
      return { coach: user._id };
    }
    if (scope === "player") {
      return { joueur: user._id };
    }
    return {};
  }

  if (user.role === "coach") {
    return { coach: user._id };
  }

  return { joueur: user._id };
}

async function populateReservation(reservationId) {
  return Reservation.findById(reservationId)
    .populate("joueur")
    .populate("coach")
    .populate("terrain")
    .populate("cours");
}

async function getAll(req, res) {
  const query = baseReservationQuery(req.user, req.query.scope);
  if (req.query.status) {
    query.statut = req.query.status;
  }
  if (req.query.type) {
    query.type = req.query.type;
  }

  const reservations = await Reservation.find(query)
    .populate("joueur")
    .populate("coach")
    .populate("terrain")
    .populate("cours")
    .sort({ date: 1, heureDebut: 1 });

  return res.json({
    success: true,
    data: reservations.map(reservationToClient),
  });
}

async function getById(req, res) {
  const reservation = await populateReservation(req.params.id);
  if (!reservation) {
    return res.status(404).json({
      success: false,
      message: "Reservation non trouvee",
    });
  }

  return res.json({
    success: true,
    data: reservationToClient(reservation),
  });
}

async function post(req, res) {
  const { type = "terrain", terrainId, courseId, date, startTime, endTime, notes = "" } = req.body;

  if (!date || !startTime || !endTime) {
    return res.status(400).json({
      success: false,
      message: "Date et horaires requis",
    });
  }

  let terrain = null;
  let course = null;
  let coachId = null;
  let title = req.body.title || "";

  if (type === "cours") {
    course = await Cours.findById(courseId).populate("coach").populate("terrain");
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Cours introuvable",
      });
    }

    coachId = course.coach?._id || course.coach;
    terrain = course.terrain?._id || course.terrain;
    title = title || course.titre;
  } else {
    terrain = await Terrain.findById(terrainId);
    if (!terrain) {
      return res.status(404).json({
        success: false,
        message: "Terrain introuvable",
      });
    }

    title = title || terrain.nom;
    terrain = terrain._id;
  }

  const reservation = await Reservation.create({
    joueur: req.user._id,
    coach: coachId,
    terrain,
    cours: course?._id || null,
    type,
    titre: title,
    date,
    heureDebut: startTime,
    heureFin: endTime,
    notes,
    statut: req.user.role === "joueur" ? "pending" : "confirmed",
  });

  const populated = await populateReservation(reservation._id);

  await createNotificationsForRoles(["admin", "superadmin"], {
    title: "Nouvelle reservation",
    content: `${req.user.prenom || ""} ${req.user.nom || ""}`.trim() + " a cree une nouvelle reservation.",
    type: "reservation",
    link: "/admin/reservations",
  });

  if (coachId) {
    await createNotification({
      userId: coachId,
      title: "Nouvelle reservation de cours",
      content: `${req.user.prenom || ""} ${req.user.nom || ""}`.trim() + " souhaite reserver un cours avec vous.",
      type: "reservation",
      link: "/coach/reservations",
    });
  }

  return res.status(201).json({
    success: true,
    data: reservationToClient(populated),
  });
}

async function put(req, res) {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    return res.status(404).json({
      success: false,
      message: "Reservation non trouvee",
    });
  }

  const isOwner = String(reservation.joueur) === String(req.user._id);
  const isCoachOwner = reservation.coach && String(reservation.coach) === String(req.user._id);
  const isAdmin = ADMIN_ROLES.includes(req.user.role);

  if (!isOwner && !isCoachOwner && !isAdmin) {
    return res.status(403).json({
      success: false,
      message: "Permissions insuffisantes",
    });
  }

  if (req.body.status) {
    reservation.statut = req.body.status;
  }
  if (req.body.notes !== undefined) {
    reservation.notes = req.body.notes;
  }
  if (req.body.date) {
    reservation.date = req.body.date;
  }
  if (req.body.startTime) {
    reservation.heureDebut = req.body.startTime;
  }
  if (req.body.endTime) {
    reservation.heureFin = req.body.endTime;
  }

  await reservation.save();

  if (req.body.status && String(reservation.joueur) !== String(req.user._id)) {
    await createNotification({
      userId: reservation.joueur,
      title: "Mise a jour de reservation",
      content: `Le statut de votre reservation est maintenant ${req.body.status}.`,
      type: "reservation",
      link: "/joueur/reservations",
    });
  }

  const populated = await populateReservation(reservation._id);
  return res.json({
    success: true,
    data: reservationToClient(populated),
  });
}

async function remove(req, res) {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    return res.status(404).json({
      success: false,
      message: "Reservation non trouvee",
    });
  }

  const isOwner = String(reservation.joueur) === String(req.user._id);
  const isAdmin = ADMIN_ROLES.includes(req.user.role);
  if (!isOwner && !isAdmin) {
    return res.status(403).json({
      success: false,
      message: "Permissions insuffisantes",
    });
  }

  await reservation.deleteOne();
  return res.json({
    success: true,
    message: "Reservation supprimee",
  });
}

module.exports = {
  getAll,
  getById,
  post,
  put,
  remove,
};
