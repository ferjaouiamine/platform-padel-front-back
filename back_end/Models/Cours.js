const mongoose = require("mongoose");

const CoursSchema = new mongoose.Schema(
  {
    coach: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    coachName: { type: String, default: "" },
    terrain: { type: mongoose.Schema.Types.ObjectId, ref: "Terrain" },
    courtName: { type: String, default: "" },
    titre: { type: String, required: true, trim: true },
    niveau: { type: String, default: "" },
    description: { type: String, default: "" },
    scheduledAt: { type: Date, required: true },
    dureeMinutes: { type: Number, default: 60 },
    statut: {
      type: String,
      enum: ["scheduled", "cancelled", "completed"],
      default: "scheduled",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Cours || mongoose.model("Cours", CoursSchema);
