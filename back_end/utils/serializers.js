function toObject(doc) {
  if (!doc) {
    return null;
  }

  return typeof doc.toObject === "function" ? doc.toObject() : doc;
}

function toId(value) {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  if (value._id) {
    return String(value._id);
  }

  return String(value);
}

function fullName(user) {
  const source = toObject(user) || {};
  return [source.prenom, source.nom].filter(Boolean).join(" ").trim() || source.nom || source.email || "Utilisateur";
}

const ROLE_LABELS = {
  joueur: "Client",
  coach: "Coach",
  admin: "Admin",
  superadmin: "Super Admin",
};

const TERRAIN_STATUS_LABELS = {
  available: "Disponible",
  maintenance: "Maintenance",
  busy: "Complet",
};

const RESERVATION_STATUS_LABELS = {
  pending: "En attente",
  confirmed: "Confirmee",
  refused: "Refusee",
  cancelled: "Annulee",
};

const ABSENCE_STATUS_LABELS = {
  pending: "En attente",
  approved: "Approuvee",
  rejected: "Refusee",
};

function userToClient(user) {
  const source = toObject(user) || {};

  return {
    id: toId(source),
    slug: source.slug || null,
    nom: source.nom || "",
    prenom: source.prenom || "",
    fullName: fullName(source),
    email: source.email || "",
    role: source.role || "joueur",
    roleLabel: ROLE_LABELS[source.role] || source.role || "Utilisateur",
    telephone: source.telephone || "",
    club: source.club || "",
    ville: source.ville || "",
    niveau: source.niveau || "",
    specialite: source.specialite || "",
    tarif: source.tarif || 0,
    experience: source.experience || 0,
    bio: source.bio || "",
    avatar: source.avatar || "",
    statut: source.statut || "active",
    createdAt: source.createdAt || null,
    updatedAt: source.updatedAt || null,
  };
}

function terrainToClient(terrain) {
  const source = toObject(terrain) || {};
  const pricePerHour = source.prixHeure || 0;

  return {
    id: toId(source),
    name: source.nom || "",
    type: source.type || "",
    location: source.localisation || "",
    status: source.statut || "available",
    statusLabel: TERRAIN_STATUS_LABELS[source.statut] || source.statut || "",
    pricePerHour,
    priceLabel: `${pricePerHour} DT/h`,
    featured: Boolean(source.featured),
    image: source.image || "",
    description: source.description || "",
    caption: source.caption || "",
    badges: Array.isArray(source.badges) ? source.badges : [],
    createdAt: source.createdAt || null,
    updatedAt: source.updatedAt || null,
  };
}

function courseToClient(course) {
  const source = toObject(course) || {};
  const coach = source.coach ? userToClient(source.coach) : null;
  const terrain = source.terrain ? terrainToClient(source.terrain) : null;
  const scheduledAt = source.scheduledAt || null;

  return {
    id: toId(source),
    title: source.titre || "",
    description: source.description || "",
    level: source.niveau || "",
    durationMinutes: source.dureeMinutes || 60,
    scheduledAt,
    coachId: coach?.id || toId(source.coach),
    coachName: coach?.fullName || source.coachName || "",
    terrainId: terrain?.id || toId(source.terrain),
    courtName: terrain?.name || source.courtName || "",
    status: source.statut || "scheduled",
    createdAt: source.createdAt || null,
    updatedAt: source.updatedAt || null,
  };
}

function reservationToClient(reservation) {
  const source = toObject(reservation) || {};
  const joueur = source.joueur ? userToClient(source.joueur) : null;
  const coach = source.coach ? userToClient(source.coach) : null;
  const terrain = source.terrain ? terrainToClient(source.terrain) : null;
  const cours = source.cours ? courseToClient(source.cours) : null;

  return {
    id: toId(source),
    type: source.type || "terrain",
    title: source.titre || terrain?.name || cours?.title || "",
    date: source.date || null,
    startTime: source.heureDebut || "",
    endTime: source.heureFin || "",
    status: source.statut || "pending",
    statusLabel: RESERVATION_STATUS_LABELS[source.statut] || source.statut || "",
    notes: source.notes || "",
    player: joueur,
    coach,
    terrain,
    course: cours,
    createdAt: source.createdAt || null,
    updatedAt: source.updatedAt || null,
  };
}

function messageToClient(message) {
  const source = toObject(message) || {};
  const sender = source.sender ? userToClient(source.sender) : null;
  const recipient = source.recipient ? userToClient(source.recipient) : null;

  return {
    id: toId(source),
    content: source.contenu || "",
    sender,
    recipient,
    senderId: sender?.id || toId(source.sender),
    recipientId: recipient?.id || toId(source.recipient),
    conversationKey: source.conversationKey || "",
    readAt: source.readAt || null,
    createdAt: source.createdAt || null,
    updatedAt: source.updatedAt || null,
  };
}

function notificationToClient(notification) {
  const source = toObject(notification) || {};

  return {
    id: toId(source),
    title: source.titre || "",
    content: source.contenu || "",
    type: source.type || "system",
    link: source.link || "",
    isRead: Boolean(source.isRead),
    createdAt: source.createdAt || null,
    updatedAt: source.updatedAt || null,
  };
}

function absenceToClient(absence) {
  const source = toObject(absence) || {};
  const coach = source.coach ? userToClient(source.coach) : null;

  return {
    id: toId(source),
    coach,
    coachId: coach?.id || toId(source.coach),
    coachName: coach?.fullName || "",
    startDate: source.dateDebut || null,
    endDate: source.dateFin || null,
    reason: source.motif || "",
    status: source.statut || "pending",
    statusLabel: ABSENCE_STATUS_LABELS[source.statut] || source.statut || "",
    createdAt: source.createdAt || null,
    updatedAt: source.updatedAt || null,
  };
}

module.exports = {
  ROLE_LABELS,
  absenceToClient,
  courseToClient,
  messageToClient,
  notificationToClient,
  reservationToClient,
  terrainToClient,
  userToClient,
};
