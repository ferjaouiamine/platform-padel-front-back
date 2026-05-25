const UserModel = require('./UserModel');
const mongoose  = require('mongoose');

const JoueurSchema = new mongoose.Schema({
  niveau: { type: String, default: 'débutant' },
});

const Joueur = UserModel.discriminator('joueur', JoueurSchema);
module.exports = Joueur;