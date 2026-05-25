const Terrain = require("../Models/Terrain");
const { terrainToClient } = require("../utils/serializers");

async function getAll(req, res) {
  const terrains = await Terrain.find({}).sort({ featured: -1, createdAt: 1 });
  res.json({
    success: true,
    data: terrains.map(terrainToClient),
  });
}

async function getById(req, res) {
  const terrain = await Terrain.findById(req.params.id);
  if (!terrain) {
    return res.status(404).json({
      success: false,
      message: "Terrain non trouve",
    });
  }

  return res.json({
    success: true,
    data: terrainToClient(terrain),
  });
}

async function post(req, res) {
  const terrain = await Terrain.create({
    nom: req.body.name,
    type: req.body.type,
    localisation: req.body.location,
    prixHeure: Number(req.body.pricePerHour || 0),
    statut: req.body.status || "available",
    featured: Boolean(req.body.featured),
    image: req.body.image || "",
    description: req.body.description || "",
    caption: req.body.caption || "",
    badges: req.body.badges || [],
  });

  return res.status(201).json({
    success: true,
    data: terrainToClient(terrain),
  });
}

async function put(req, res) {
  const terrain = await Terrain.findById(req.params.id);
  if (!terrain) {
    return res.status(404).json({
      success: false,
      message: "Terrain non trouve",
    });
  }

  terrain.nom = req.body.name ?? terrain.nom;
  terrain.type = req.body.type ?? terrain.type;
  terrain.localisation = req.body.location ?? terrain.localisation;
  terrain.prixHeure = req.body.pricePerHour ?? terrain.prixHeure;
  terrain.statut = req.body.status ?? terrain.statut;
  terrain.featured = req.body.featured ?? terrain.featured;
  terrain.image = req.body.image ?? terrain.image;
  terrain.description = req.body.description ?? terrain.description;
  terrain.caption = req.body.caption ?? terrain.caption;
  terrain.badges = req.body.badges ?? terrain.badges;

  await terrain.save();

  return res.json({
    success: true,
    data: terrainToClient(terrain),
  });
}

async function remove(req, res) {
  const terrain = await Terrain.findByIdAndDelete(req.params.id);
  if (!terrain) {
    return res.status(404).json({
      success: false,
      message: "Terrain non trouve",
    });
  }

  return res.json({
    success: true,
    message: "Terrain supprime",
  });
}

module.exports = {
  getAll,
  getById,
  post,
  put,
  remove,
};
