const mongoose = require('mongoose');

const StatistiqueSchema = new mongoose.Schema({
  totalReservations: Number,
  totalJoueurs: Number,
  totalCoaches: Number,
  chiffreAffaire: Number,
});

module.exports = mongoose.model('Statistique', StatistiqueSchema);