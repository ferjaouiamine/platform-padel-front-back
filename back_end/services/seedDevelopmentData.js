const Absence = require("../Models/Absence");
const Cours = require("../Models/Cours");
const Message = require("../Models/Message");
const Notification = require("../Models/Notification");
const Reservation = require("../Models/Reservation");
const Terrain = require("../Models/Terrain");
const User = require("../Models/UserModel");

const TUNISIAN_FIRST_NAMES = [
  "Ahmed",
  "Ala",
  "Amal",
  "Amel",
  "Amine",
  "Amira",
  "Anis",
  "Asma",
  "Aymen",
  "Aziz",
  "Basma",
  "Bilel",
  "Chaima",
  "Dhia",
  "Eya",
  "Fares",
  "Ghofrane",
  "Hanen",
  "Hamza",
  "Hela",
  "Hiba",
  "Ines",
  "Islam",
  "Jihen",
  "Khalil",
  "Lamia",
  "Lina",
  "Lobna",
  "Mahdi",
  "Malek",
  "Maram",
  "Mariem",
  "Marouen",
  "Mehdi",
  "Moez",
  "Mohamed",
  "Nader",
  "Nesrine",
  "Nour",
  "Omar",
  "Ons",
  "Oumaima",
  "Oussama",
  "Rania",
  "Rayen",
  "Rim",
  "Sahar",
  "Sami",
  "Sana",
  "Seif",
  "Sinda",
  "Sonia",
  "Souha",
  "Taha",
  "Tarak",
  "Walid",
  "Wided",
  "Yassine",
  "Yosra",
  "Zied",
];

const TUNISIAN_LAST_NAMES = [
  "Abid",
  "Ayadi",
  "Baccar",
  "Bahloul",
  "Ben Amor",
  "Ben Ali",
  "Ben Mahmoud",
  "Ben Moussa",
  "Ben Salem",
  "Ben Youssef",
  "Bouazizi",
  "Chaabane",
  "Dridi",
  "Ferjani",
  "Gharbi",
  "Ghozzi",
  "Hamdi",
  "Hammami",
  "Jaziri",
  "Jlassi",
  "Karray",
  "Kefi",
  "Khalfallah",
  "Khemiri",
  "Khlifi",
  "Laabidi",
  "Mansouri",
  "Mejri",
  "Mokni",
  "Mzoughi",
  "Nefzi",
  "Saidi",
  "Sassi",
  "Slama",
  "Souissi",
  "Trabelsi",
];

const TUNISIAN_CITIES = ["Tunis", "Sousse", "Sfax", "Nabeul", "Monastir", "Mahdia", "Bizerte", "Ariana", "La Marsa", "Hammamet"];
const PLAYER_LEVELS = ["Debutant", "Intermediaire", "Avance"];
const COACH_SPECIALTIES = [
  "Defense & placement",
  "Puissance & finitions",
  "Tactique du double",
  "Jeu au filet",
  "Regularite & endurance",
  "Lecture du jeu",
  "Transition defense attaque",
  "Precision & bandeja",
];
const TERRAIN_TYPES = ["Interieur", "Exterieur"];
const TERRAIN_STATUSES = ["available", "available", "available", "busy", "maintenance"];
const COURSE_LEVELS = ["Debutant", "Intermediaire", "Avance"];
const RESERVATION_STATUSES = ["confirmed", "confirmed", "confirmed", "pending", "refused", "cancelled"];
const COURSE_STATUSES = ["scheduled", "scheduled", "scheduled", "completed", "cancelled"];
const ABSENCE_STATUSES = ["pending", "approved", "rejected"];
const TERRAIN_IMAGES = [
  "/images/terrains/terrain1.jpeg",
  "/images/terrains/terrain2.webp",
  "/images/terrains/terrain3.jpeg",
];
const COACH_IMAGES = [
  "/images/coaches/coach1.jpg",
  "/images/coaches/coach2.jpg",
  "/images/coaches/coach3.jpeg",
  "/images/coaches/coach4.jpeg",
];
const TERRAIN_LOCATION_LABELS = [
  "Zone Premium",
  "Academy Hall",
  "Terrasse Ouest",
  "Bloc Central",
  "Wing Nord",
  "Wing Sud",
  "Rooftop Club",
  "Zone Competition",
];

const CLUB_NAME = "Padel Booking Tunis";
const SUPERADMIN_EMAIL = "superadmin@padel.local";
const SUPERADMIN_PASSWORD = "secret123";
const BULK_PASSWORD = "secret123";
const BULK_DATA_TAG = "[seed-powerbi]";

const DEMO_USERS = [
  {
    prenom: "Karim",
    nom: "Ben Salah",
    slug: "karim-ben-salah",
    email: "joueur@padel.local",
    motDePasse: "secret123",
    role: "joueur",
    telephone: "+216 20 000 001",
    club: CLUB_NAME,
    ville: "Tunis",
    niveau: "Intermediaire",
    avatar: "/images/coaches/coach4.jpeg",
  },
  {
    prenom: "Marco",
    nom: "Silva",
    slug: "marco-silva",
    email: "coach@padel.local",
    motDePasse: "secret123",
    role: "coach",
    telephone: "+216 20 000 002",
    club: CLUB_NAME,
    ville: "Tunis",
    specialite: "Puissance & finitions",
    tarif: 52,
    experience: 10,
    bio: "Coach axe sur l'attaque, la volee et les finitions au filet.",
    avatar: "/images/coaches/coach1.jpg",
  },
  {
    prenom: "Elena",
    nom: "Rodriguez",
    slug: "elena-rodriguez",
    email: "elena@padel.local",
    motDePasse: "secret123",
    role: "coach",
    telephone: "+216 20 000 003",
    club: CLUB_NAME,
    ville: "Tunis",
    specialite: "Defense & placement",
    tarif: 48,
    experience: 8,
    bio: "Coach specialisee dans la defense, le placement et la regularite.",
    avatar: "/images/coaches/coach2.jpg",
  },
  {
    prenom: "Nadia",
    nom: "Trabelsi",
    slug: "nadia-trabelsi",
    email: "admin@padel.local",
    motDePasse: "secret123",
    role: "admin",
    telephone: "+216 20 000 004",
    club: CLUB_NAME,
    ville: "Tunis",
    avatar: "/images/coaches/coach3.jpeg",
  },
  {
    prenom: "Aymen",
    nom: "Gharbi",
    slug: "aymen-gharbi",
    email: SUPERADMIN_EMAIL,
    motDePasse: SUPERADMIN_PASSWORD,
    role: "superadmin",
    telephone: "+216 20 000 005",
    club: "Padel Booking Group",
    ville: "Tunis",
    avatar: "/images/coaches/coach1.jpg",
  },
  {
    prenom: "Meriem",
    nom: "Khlifi",
    slug: "meriem-khlifi",
    email: "meriem@padel.local",
    motDePasse: "secret123",
    role: "joueur",
    telephone: "+216 20 000 006",
    club: CLUB_NAME,
    ville: "Sousse",
    niveau: "Avance",
    avatar: "/images/coaches/coach2.jpg",
  },
];

const DEMO_TERRAINS = [
  {
    nom: "Le Pavillon de Verre",
    type: "Exterieur",
    localisation: "Zone Premium",
    prixHeure: 45,
    statut: "available",
    featured: true,
    image: "/images/terrains/terrain1.jpeg",
    description: "Terrain panoramique premium pour matchs et cours.",
    caption: "Le court phare du club.",
    badges: ["Circuit Pro", "Exterieur"],
  },
  {
    nom: "Sunset Terrace",
    type: "Exterieur",
    localisation: "Terrasse Ouest",
    prixHeure: 42,
    statut: "available",
    image: "/images/terrains/terrain2.webp",
    description: "Terrain en exterieur ideal pour les matchs du soir.",
    caption: "Vue degagee et ambiance club.",
    badges: ["Premium"],
  },
  {
    nom: "Zone Academy",
    type: "Interieur",
    localisation: "Zone Academy",
    prixHeure: 40,
    statut: "maintenance",
    image: "/images/terrains/terrain3.jpeg",
    description: "Terrain dedie aux cours et au travail technique.",
    caption: "Parfait pour le coaching.",
    badges: ["Academy"],
  },
];

function toEmailSlug(value = "") {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".");
}

function pick(list, index) {
  return list[index % list.length];
}

function buildPhone(index, prefix = 50) {
  return `+216 ${prefix} ${String(index + 1).padStart(3, "0")} ${String(index + 11).padStart(3, "0")}`;
}

function buildDateFromOffset(daysOffset, hour = 10, minute = 0) {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  date.setDate(date.getDate() + daysOffset);
  return date;
}

function startOfDayWithOffset(daysOffset) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysOffset);
  return date;
}

function buildBulkPlayers() {
  return Array.from({ length: 48 }, (_, index) => {
    const prenom = pick(TUNISIAN_FIRST_NAMES, index + 2);
    const nom = pick(TUNISIAN_LAST_NAMES, index + 5);
    const city = pick(TUNISIAN_CITIES, index);

    return {
      prenom,
      nom,
      email: `joueur${String(index + 1).padStart(2, "0")}@powerbi.padel.local`,
      motDePasse: BULK_PASSWORD,
      role: "joueur",
      telephone: buildPhone(index, 51),
      club: CLUB_NAME,
      ville: city,
      niveau: pick(PLAYER_LEVELS, index),
      avatar: pick(COACH_IMAGES, index),
    };
  });
}

function buildBulkCoaches() {
  return Array.from({ length: 18 }, (_, index) => {
    const prenom = pick(TUNISIAN_FIRST_NAMES, index + 17);
    const nom = pick(TUNISIAN_LAST_NAMES, index + 11);

    return {
      prenom,
      nom,
      email: `coach${String(index + 1).padStart(2, "0")}@powerbi.padel.local`,
      motDePasse: BULK_PASSWORD,
      role: "coach",
      telephone: buildPhone(index, 55),
      club: CLUB_NAME,
      ville: pick(TUNISIAN_CITIES, index + 3),
      specialite: pick(COACH_SPECIALTIES, index),
      tarif: 35 + (index % 10) * 3,
      experience: 3 + (index % 12),
      niveau: pick(PLAYER_LEVELS, index + 1),
      bio: `${prenom} ${nom} accompagne les joueurs du club sur ${pick(COACH_SPECIALTIES, index).toLowerCase()} avec une approche moderne et progressive.`,
      avatar: pick(COACH_IMAGES, index),
      statut: index % 9 === 0 ? "leave" : "active",
    };
  });
}

function buildBulkAdmins() {
  return Array.from({ length: 1 }, (_, index) => {
    const prenom = pick(["Nour", "Sarra", "Yassine", "Walid"], index);
    const nom = pick(["Trabelsi", "Ayadi", "Ben Salem", "Gharbi"], index + 1);

    return {
      prenom,
      nom,
      email: `admin${String(index + 1).padStart(2, "0")}@powerbi.padel.local`,
      motDePasse: BULK_PASSWORD,
      role: "admin",
      telephone: buildPhone(index, 58),
      club: CLUB_NAME,
      ville: pick(TUNISIAN_CITIES, index),
      avatar: pick(COACH_IMAGES, index + 1),
    };
  });
}

function buildBulkTerrains() {
  return Array.from({ length: 27 }, (_, index) => {
    const sector = index + 4;
    const type = pick(TERRAIN_TYPES, index);
    const status = pick(TERRAIN_STATUSES, index);
    const location = `${pick(TERRAIN_LOCATION_LABELS, index)} ${String((index % 6) + 1)}`;

    return {
      nom: `Court ${String(sector).padStart(2, "0")} ${pick(["Carthage", "Jasmin", "Azur", "Medina", "Olivier", "Cedre"], index)}`,
      type,
      localisation: location,
      prixHeure: 32 + (index % 8) * 2,
      statut: status,
      featured: index === 0,
      image: pick(TERRAIN_IMAGES, index),
      description: `Terrain ${type.toLowerCase()} adapte aux matchs loisirs, entrainements et sessions club.`,
      caption: `${location}, ambiance ${status === "maintenance" ? "technique" : "premium"} et acces rapide.`,
      badges: [type, status === "available" ? "Disponible" : status === "busy" ? "Fort trafic" : "Maintenance"],
    };
  });
}

async function ensureEntityByUniqueField(Model, uniqueField, data) {
  let entity = await Model.findOne({ [uniqueField]: data[uniqueField] });

  if (!entity) {
    entity = await Model.create(data);
    return entity;
  }

  const patch = {};
  for (const [key, value] of Object.entries(data)) {
    if (key === "motDePasse") {
      continue;
    }

    if (entity[key] === undefined || entity[key] === null || entity[key] === "" || entity[key] === 0) {
      patch[key] = value;
    }
  }

  if (Object.keys(patch).length > 0) {
    Object.assign(entity, patch);
    await entity.save();
  }

  return entity;
}

function ensureSeedDependency(entity, label) {
  if (!entity) {
    throw new Error(`Impossible de preparer les donnees de demo : ${label} est introuvable.`);
  }

  return entity;
}

async function ensureUsers() {
  const allUsers = [...DEMO_USERS, ...buildBulkPlayers(), ...buildBulkCoaches(), ...buildBulkAdmins()];

  for (const userData of allUsers) {
    await ensureEntityByUniqueField(User, "email", userData);
  }
}

async function ensureTerrains() {
  const allTerrains = [...DEMO_TERRAINS, ...buildBulkTerrains()];

  for (const terrainData of allTerrains) {
    await ensureEntityByUniqueField(Terrain, "nom", terrainData);
  }
}

async function fetchSeedPools() {
  const [players, coaches, admins, terrains] = await Promise.all([
    User.find({ role: "joueur" }).sort({ email: 1 }),
    User.find({ role: "coach" }).sort({ email: 1 }),
    User.find({ role: "admin" }).sort({ email: 1 }),
    Terrain.find({}).sort({ nom: 1 }),
  ]);

  if (!players.length || !coaches.length || !admins.length || !terrains.length) {
    throw new Error("Impossible de construire les donnees Power BI car les pools de seed sont incomplets.");
  }

  return { players, coaches, admins, terrains };
}

function buildBulkCourses({ coaches, terrains }) {
  return Array.from({ length: 47 }, (_, index) => {
    const coach = pick(coaches, index);
    const terrain = pick(terrains, index + 2);
    const date = buildDateFromOffset(-120 + index * 2, 8 + (index % 10), index % 2 === 0 ? 0 : 30);
    const level = pick(COURSE_LEVELS, index);
    const status = pick(COURSE_STATUSES, index);
    const courseType = pick(["Cours prive", "Collectif", "Clinique tactique", "Atelier match"], index);

    return {
      coach: coach._id,
      coachName: `${coach.prenom} ${coach.nom}`,
      terrain: terrain._id,
      courtName: terrain.nom,
      titre: `${courseType} ${String(index + 1).padStart(2, "0")} - ${coach.prenom}`,
      niveau: level,
      description: `${courseType} axe sur ${coach.specialite || "la progression technique"} pour niveau ${level.toLowerCase()}. ${BULK_DATA_TAG} cours ${index + 1}`,
      scheduledAt: date,
      dureeMinutes: 60 + (index % 3) * 30,
      statut: status,
    };
  });
}

async function ensureCoursesAndReservations() {
  const pools = await fetchSeedPools();

  const [player, secondPlayer, coach, secondCoach] = await Promise.all([
    User.findOne({ email: "joueur@padel.local" }),
    User.findOne({ email: "meriem@padel.local" }),
    User.findOne({ email: "coach@padel.local" }),
    User.findOne({ email: "elena@padel.local" }),
  ]);
  const coreTerrains = await Promise.all([
    Terrain.findOne({ nom: "Le Pavillon de Verre" }),
    Terrain.findOne({ nom: "Sunset Terrace" }),
    Terrain.findOne({ nom: "Zone Academy" }),
  ]);

  ensureSeedDependency(player, "le joueur de demo principal");
  ensureSeedDependency(secondPlayer, "le second joueur de demo");
  ensureSeedDependency(coach, "le coach de demo principal");
  ensureSeedDependency(secondCoach, "le second coach de demo");
  coreTerrains.forEach((terrain, index) => ensureSeedDependency(terrain, `le terrain de demo #${index + 1}`));

  let courses = await Cours.find({}).sort({ createdAt: 1 });

  if (courses.length === 0) {
    courses = await Cours.create([
      {
        coach: coach._id,
        coachName: `${coach.prenom} ${coach.nom}`,
        terrain: coreTerrains[0]._id,
        courtName: coreTerrains[0].nom,
        titre: "Cours prive - Clara",
        niveau: "Intermediaire",
        description: "Travail sur les bases offensives et les finitions.",
        scheduledAt: buildDateFromOffset(1, 18, 0),
        dureeMinutes: 90,
        statut: "scheduled",
      },
      {
        coach: coach._id,
        coachName: `${coach.prenom} ${coach.nom}`,
        terrain: coreTerrains[1]._id,
        courtName: coreTerrains[1].nom,
        titre: "Collectif intermediaire",
        niveau: "Intermediaire",
        description: "Jeu en double, transitions et gestion du filet.",
        scheduledAt: buildDateFromOffset(2, 19, 0),
        dureeMinutes: 60,
        statut: "scheduled",
      },
      {
        coach: secondCoach._id,
        coachName: `${secondCoach.prenom} ${secondCoach.nom}`,
        terrain: coreTerrains[2]._id,
        courtName: coreTerrains[2].nom,
        titre: "Session defense & placement",
        niveau: "Avance",
        description: "Lecture des trajectoires et relances propres.",
        scheduledAt: buildDateFromOffset(3, 17, 0),
        dureeMinutes: 60,
        statut: "scheduled",
      },
    ]);
  }

  const bulkCourses = buildBulkCourses(pools);
  for (const courseData of bulkCourses) {
    const existingCourse = await Cours.findOne({
      titre: courseData.titre,
      coach: courseData.coach,
      scheduledAt: courseData.scheduledAt,
    });

    if (!existingCourse) {
      await Cours.create(courseData);
    }
  }

  courses = await Cours.find({}).sort({ scheduledAt: 1 });

  const fixedReservations = [
    {
      joueur: player._id,
      terrain: coreTerrains[0]._id,
      coach: coach._id,
      type: "cours",
      cours: courses[0]?._id,
      titre: `Cours avec ${coach.prenom} ${coach.nom}`,
      date: buildDateFromOffset(1, 0, 0),
      heureDebut: "18:00",
      heureFin: "19:30",
      statut: "pending",
      notes: "Cours individuel",
    },
    {
      joueur: player._id,
      terrain: coreTerrains[1]._id,
      type: "terrain",
      titre: coreTerrains[1].nom,
      date: buildDateFromOffset(2, 0, 0),
      heureDebut: "19:00",
      heureFin: "20:30",
      statut: "confirmed",
      notes: "Reservation club",
    },
    {
      joueur: secondPlayer._id,
      terrain: coreTerrains[2]._id,
      coach: secondCoach._id,
      type: "cours",
      cours: courses[2]?._id,
      titre: `Cours avec ${secondCoach.prenom} ${secondCoach.nom}`,
      date: buildDateFromOffset(3, 0, 0),
      heureDebut: "17:00",
      heureFin: "18:00",
      statut: "confirmed",
      notes: "Seance avancee",
    },
  ];

  for (const reservationData of fixedReservations) {
    const existingReservation = await Reservation.findOne({
      titre: reservationData.titre,
      joueur: reservationData.joueur,
      date: reservationData.date,
      heureDebut: reservationData.heureDebut,
    });

    if (!existingReservation) {
      await Reservation.create(reservationData);
    }
  }

  const bulkReservations = Array.from({ length: 320 }, (_, index) => {
    const joueur = pick(pools.players, index);
    const terrain = pick(pools.terrains, index + 4);
    const coachRef = pick(pools.coaches, index + 7);
    const courseRef = courses[index % courses.length];
    const isCourseReservation = index % 3 === 0;
    const reservationDate = startOfDayWithOffset(-150 + (index % 180));
    const startHour = 7 + (index % 12);
    const startMinute = index % 2 === 0 ? "00" : "30";
    const durationMinutes = isCourseReservation ? 60 + (index % 2) * 30 : 90;
    const endDate = new Date(`2000-01-01T${String(startHour).padStart(2, "0")}:${startMinute}:00`);
    endDate.setMinutes(endDate.getMinutes() + durationMinutes);
    const endHour = String(endDate.getHours()).padStart(2, "0");
    const endMinute = String(endDate.getMinutes()).padStart(2, "0");
    const status = pick(RESERVATION_STATUSES, index);

    return {
      joueur: joueur._id,
      coach: isCourseReservation ? coachRef._id : undefined,
      terrain: terrain._id,
      cours: isCourseReservation ? courseRef?._id : undefined,
      type: isCourseReservation ? "cours" : "terrain",
      titre: isCourseReservation ? `${courseRef?.titre || `Cours ${index + 1}`} - ${joueur.prenom}` : `${terrain.nom} - Session ${index + 1}`,
      date: reservationDate,
      heureDebut: `${String(startHour).padStart(2, "0")}:${startMinute}`,
      heureFin: `${endHour}:${endMinute}`,
      statut: status,
      notes: `${BULK_DATA_TAG} reservation ${String(index + 1).padStart(3, "0")}`,
    };
  });

  for (const reservationData of bulkReservations) {
    const existingReservation = await Reservation.findOne({ notes: reservationData.notes });
    if (!existingReservation) {
      await Reservation.create(reservationData);
    }
  }
}

async function ensureMessages() {
  const { players, coaches } = await fetchSeedPools();
  const bulkMessages = Array.from({ length: 80 }, (_, index) => {
    const player = pick(players, index);
    const coach = pick(coaches, index + 2);
    const sender = index % 2 === 0 ? coach : player;
    const recipient = index % 2 === 0 ? player : coach;
    const conversationKey = Message.buildConversationKey(player._id, coach._id);

    return {
      sender: sender._id,
      recipient: recipient._id,
      contenu: `${BULK_DATA_TAG} message ${index + 1} entre ${player.prenom} et ${coach.prenom}.`,
      conversationKey,
      createdAt: buildDateFromOffset(-60 + index, 9 + (index % 8), index % 2 === 0 ? 0 : 30),
      updatedAt: buildDateFromOffset(-60 + index, 9 + (index % 8), index % 2 === 0 ? 0 : 30),
    };
  });

  for (const messageData of bulkMessages) {
    const existingMessage = await Message.findOne({ contenu: messageData.contenu });
    if (!existingMessage) {
      await Message.create(messageData);
    }
  }
}

async function ensureAbsences() {
  const { coaches } = await fetchSeedPools();
  const bulkAbsences = Array.from({ length: 24 }, (_, index) => {
    const coach = pick(coaches, index);
    const startDate = startOfDayWithOffset(-30 + index * 3);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1 + (index % 4));

    return {
      coach: coach._id,
      dateDebut: startDate,
      dateFin: endDate,
      motif: `${BULK_DATA_TAG} indisponibilite ${index + 1} - ${pick(["tournoi national", "formation interne", "deplacement club", "recuperation"], index)}`,
      statut: pick(ABSENCE_STATUSES, index),
    };
  });

  for (const absenceData of bulkAbsences) {
    const existingAbsence = await Absence.findOne({ motif: absenceData.motif });
    if (!existingAbsence) {
      await Absence.create(absenceData);
    }
  }
}

async function ensureNotifications() {
  const { players, coaches, admins } = await fetchSeedPools();
  const superAdmin = await User.findOne({ email: SUPERADMIN_EMAIL });
  ensureSeedDependency(superAdmin, "le super admin pour les notifications");

  const recipients = [...players.slice(0, 20), ...coaches.slice(0, 12), ...admins, superAdmin];
  const types = ["reservation", "message", "absence", "system"];
  const links = {
    reservation: "/joueur/reservations",
    message: "/coach/reservations",
    absence: "/coach/demandes-absence",
    system: "/admin/dashboard",
  };

  const bulkNotifications = Array.from({ length: 140 }, (_, index) => {
    const user = pick(recipients, index);
    const type = pick(types, index);

    return {
      user: user._id,
      titre: `${pick(["Nouvelle alerte", "Mise a jour", "Rappel", "Validation"], index)} ${index + 1}`,
      contenu: `${BULK_DATA_TAG} notification ${index + 1} pour ${user.prenom || user.email}.`,
      type,
      link: links[type],
      isRead: index % 4 === 0,
      createdAt: buildDateFromOffset(-45 + (index % 40), 8 + (index % 10), index % 2 === 0 ? 0 : 20),
      updatedAt: buildDateFromOffset(-45 + (index % 40), 8 + (index % 10), index % 2 === 0 ? 0 : 20),
    };
  });

  for (const notificationData of bulkNotifications) {
    const existingNotification = await Notification.findOne({ contenu: notificationData.contenu });
    if (!existingNotification) {
      await Notification.create(notificationData);
    }
  }
}

async function seedDevelopmentData() {
  await ensureUsers();
  await ensureTerrains();
  await ensureCoursesAndReservations();
  await ensureMessages();
  await ensureAbsences();
  await ensureNotifications();
}

module.exports = {
  seedDevelopmentData,
};
