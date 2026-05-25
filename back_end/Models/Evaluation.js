const mongoose = require('mongoose');

const EvaluationSchema = new mongoose.Schema({
  idEvaluation: Number,
  note: Number,
  date: Date,
});

module.exports = mongoose.model('Evaluation', EvaluationSchema);