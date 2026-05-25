const Cours = require("../Models/Cours");
const Reservation = require("../Models/Reservation");
const Terrain = require("../Models/Terrain");
const User = require("../Models/UserModel");
const { reservationToClient, userToClient } = require("../utils/serializers");

function buildLastDaysSeries(items, days = 7) {
  const now = new Date();
  const buckets = Array.from({ length: days }).map((_, index) => {
    const current = new Date(now);
    current.setHours(0, 0, 0, 0);
    current.setDate(now.getDate() - (days - index - 1));

    return {
      label: current.toLocaleDateString("fr-FR", { weekday: "short" }).toUpperCase(),
      day: current,
      value: 0,
    };
  });

  items.forEach((item) => {
    const sourceDate = new Date(item.date || item.createdAt);
    sourceDate.setHours(0, 0, 0, 0);
    const bucket = buckets.find((entry) => entry.day.getTime() === sourceDate.getTime());
    if (bucket) {
      bucket.value += 1;
    }
  });

  return buckets.map(({ label, value }) => ({ label, value }));
}

function calculateRevenue(reservations) {
  return reservations.reduce((total, reservation) => {
    if (reservation.statut !== "confirmed") {
      return total;
    }

    if (reservation.terrain?.prixHeure) {
      return total + reservation.terrain.prixHeure;
    }

    return total;
  }, 0);
}

async function getAdminDashboard(req, res) {
  const [reservations, playersCount, coachesCount, terrainCount, courseCount] = await Promise.all([
    Reservation.find({})
      .populate("joueur", "nom prenom role avatar email")
      .populate("coach", "nom prenom role avatar email")
      .populate("terrain", "nom prixHeure"),
    User.countDocuments({ role: "joueur" }),
    User.countDocuments({ role: "coach" }),
    Terrain.countDocuments(),
    Cours.countDocuments(),
  ]);

  const pendingReservations = reservations.filter((reservation) => reservation.statut === "pending");
  const confirmedToday = reservations.filter((reservation) => {
    if (reservation.statut !== "confirmed") {
      return false;
    }

    const current = new Date(reservation.date);
    const today = new Date();
    return current.toDateString() === today.toDateString();
  });
  const dailyCapacity = terrainCount * 4;
  const occupiedSlots = confirmedToday.length;
  const availableSlots = Math.max(dailyCapacity - occupiedSlots, 0);
  const occupancyRate = dailyCapacity === 0 ? 0 : Math.min(100, Math.round((occupiedSlots / dailyCapacity) * 100));

  res.json({
    success: true,
    data: {
      cards: {
        totalReservations: reservations.length,
        pendingReservations: pendingReservations.length,
        activePlayers: playersCount,
        coaches: coachesCount,
        terrains: terrainCount,
        occupancyRate,
        monthlyRevenue: calculateRevenue(reservations),
        weeklyLessons: courseCount,
      },
      occupancyBreakdown: {
        occupiedSlots,
        availableSlots,
        capacity: dailyCapacity,
      },
      reservationVolume: buildLastDaysSeries(reservations, 7),
      reservationCharts: reservations
        .sort((first, second) => new Date(first.date || first.createdAt) - new Date(second.date || second.createdAt))
        .map(reservationToClient),
      recentReservations: reservations
        .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
        .slice(0, 6)
        .map(reservationToClient),
    },
  });
}

async function getSuperAdminDashboard(req, res) {
  const [users, reservations, terrains] = await Promise.all([
    User.find({}).sort({ createdAt: -1 }),
    Reservation.find({}),
    Terrain.countDocuments(),
  ]);

  const admins = users.filter((user) => ["admin", "superadmin"].includes(user.role));
  const occupancyRate = terrains === 0 ? 0 : Math.min(100, Math.round((reservations.filter((reservation) => reservation.statut === "confirmed").length / (terrains * 4)) * 100));

  res.json({
    success: true,
    data: {
      cards: {
        admins: admins.length,
        coaches: users.filter((user) => user.role === "coach").length,
        players: users.filter((user) => user.role === "joueur").length,
        reservations: reservations.length,
        occupancyRate,
      },
      recentUsers: users.slice(0, 8).map(userToClient),
      activitySeries: buildLastDaysSeries(reservations, 12),
    },
  });
}

module.exports = {
  getAdminDashboard,
  getSuperAdminDashboard,
};
