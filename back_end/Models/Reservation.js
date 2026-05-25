const mongoose = require("mongoose");

const ReservationSchema = new mongoose.Schema(
  {
    joueur: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    coach: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    terrain: { type: mongoose.Schema.Types.ObjectId, ref: "Terrain" },
    cours: { type: mongoose.Schema.Types.ObjectId, ref: "Cours" },
    type: {
      type: String,
      enum: ["terrain", "cours"],
      required: true,
    },
    titre: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    heureDebut: { type: String, required: true },
    heureFin: { type: String, required: true },
    statut: {
      type: String,
      enum: ["pending", "confirmed", "refused", "cancelled"],
      default: "pending",
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Reservation || mongoose.model("Reservation", ReservationSchema);
