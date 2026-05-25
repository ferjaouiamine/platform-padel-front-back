const mongoose = require('mongoose');

const DemandeSchema = new mongoose.Schema({
  idDemande: Number,
  dateDemande: Date,
  statut: String,
  type: String,
});

module.exports = mongoose.model('Demande', DemandeSchema);