const UserModel = require('./UserModel');
const mongoose  = require('mongoose');

const CoachSchema = new mongoose.Schema({
  specialite: { type: String },
  tarif:      { type: Number },
  experience: { type: Number },
});

const Coach = UserModel.discriminator('coach', CoachSchema);
module.exports = Coach;