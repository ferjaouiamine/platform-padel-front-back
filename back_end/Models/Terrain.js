const mongoose = require("mongoose");

const TerrainSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    type: { type: String, default: "" },
    localisation: { type: String, default: "" },
    prixHeure: { type: Number, required: true, default: 0 },
    statut: {
      type: String,
      enum: ["available", "maintenance", "busy"],
      default: "available",
    },
    featured: { type: Boolean, default: false },
    image: { type: String, default: "" },
    description: { type: String, default: "" },
    caption: { type: String, default: "" },
    badges: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Terrain || mongoose.model("Terrain", TerrainSchema);
