const mongoose = require("mongoose");

const AbsenceSchema = new mongoose.Schema(
  {
    coach: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    dateDebut: { type: Date, required: true },
    dateFin: { type: Date, required: true },
    motif: { type: String, required: true, trim: true },
    statut: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Absence || mongoose.model("Absence", AbsenceSchema);
