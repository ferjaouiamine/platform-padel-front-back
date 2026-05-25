const User = require("../Models/UserModel");
const { isEmailDeliveryConfigured, sendCoachAccountEmail } = require("../services/emailService");
const { userToClient } = require("../utils/serializers");

const ADMIN_ROLES = ["admin", "superadmin"];
const SELF_EDITABLE_FIELDS = ["nom", "prenom", "telephone", "niveau", "specialite", "tarif", "experience", "bio", "club", "ville", "avatar"];
const ADMIN_EDITABLE_FIELDS = [...SELF_EDITABLE_FIELDS, "role", "email", "statut", "slug"];

function pick(source, fields) {
  return fields.reduce((result, field) => {
    if (Object.prototype.hasOwnProperty.call(source, field)) {
      result[field] = source[field];
    }
    return result;
  }, {});
}

async function saveUserUpdates(user, payload) {
  Object.entries(payload).forEach(([key, value]) => {
    user[key] = value;
  });

  await user.save();
  return user;
}

async function getAllUsers(req, res) {
  const { role, slug, q, status } = req.query;

  if (!req.user && role !== "coach") {
    return res.status(401).json({
      success: false,
      message: "Authentification requise",
    });
  }

  if (req.user && !ADMIN_ROLES.includes(req.user.role) && role !== "coach") {
    return res.status(403).json({
      success: false,
      message: "Permissions insuffisantes",
    });
  }

  const filter = {};
  if (role) {
    filter.role = role;
  }
  if (slug) {
    filter.slug = slug;
  }
  if (status) {
    filter.statut = status;
  }
  if (q) {
    filter.$or = [
      { nom: { $regex: q, $options: "i" } },
      { prenom: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { specialite: { $regex: q, $options: "i" } },
    ];
  }

  const users = await User.find(filter).sort({ createdAt: -1 });

  return res.json({
    success: true,
    count: users.length,
    data: users.map(userToClient),
  });
}

async function getCurrentUser(req, res) {
  return res.json({
    success: true,
    data: userToClient(req.user),
  });
}

async function updateCurrentUser(req, res) {
  const user = await User.findById(req.user._id).select("+motDePasse");
  const payload = pick(req.body, SELF_EDITABLE_FIELDS);

  if (req.body.password) {
    user.motDePasse = req.body.password;
  }

  await saveUserUpdates(user, payload);

  return res.json({
    success: true,
    data: userToClient(user),
  });
}

async function createUser(req, res) {
  const { nom, prenom = "", email, password, confirmPassword, passwordConfirmation, role = "joueur" } = req.body;

  if ((confirmPassword || passwordConfirmation) && password !== (confirmPassword || passwordConfirmation)) {
    return res.status(400).json({
      success: false,
      message: "La confirmation du mot de passe ne correspond pas",
    });
  }

  if (!nom || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Nom, email et mot de passe sont requis",
    });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "Cet email existe deja",
    });
  }

  if (role === "coach" && !isEmailDeliveryConfigured()) {
    return res.status(500).json({
      success: false,
      message: "SMTP non configure. Configurez l'envoi d'e-mail dans back_end/.env avant de creer un compte coach.",
    });
  }

  const user = await User.create({
    ...pick(req.body, ADMIN_EDITABLE_FIELDS),
    prenom,
    nom,
    email,
    role,
    motDePasse: password,
  });

  let coachMail = null;
  if (role === "coach") {
    try {
      coachMail = await sendCoachAccountEmail({
        email,
        fullName: [prenom, nom].filter(Boolean).join(" ").trim(),
        password,
      });
    } catch (mailError) {
      console.error("Unable to send coach account email", mailError);
      await user.deleteOne();
      return res.status(500).json({
        success: false,
        message: "Le compte coach n'a pas ete cree, car l'e-mail avec les identifiants n'a pas pu etre envoye.",
      });
    }
  }

  return res.status(201).json({
    success: true,
    data: userToClient(user),
    mail: coachMail,
  });
}

async function getUserById(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Utilisateur non trouve",
    });
  }

  if (!ADMIN_ROLES.includes(req.user.role) && String(req.user._id) !== String(user._id)) {
    return res.status(403).json({
      success: false,
      message: "Permissions insuffisantes",
    });
  }

  return res.json({
    success: true,
    data: userToClient(user),
  });
}

async function updateUser(req, res) {
  const user = await User.findById(req.params.id).select("+motDePasse");
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Utilisateur non trouve",
    });
  }

  const payload = pick(req.body, ADMIN_EDITABLE_FIELDS);
  if (req.body.password) {
    user.motDePasse = req.body.password;
  }

  await saveUserUpdates(user, payload);

  return res.json({
    success: true,
    data: userToClient(user),
  });
}

async function deleteUser(req, res) {
  if (String(req.user._id) === String(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Vous ne pouvez pas supprimer votre propre compte",
    });
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Utilisateur non trouve",
    });
  }

  return res.json({
    success: true,
    message: "Utilisateur supprime",
  });
}

module.exports = {
  createUser,
  deleteUser,
  getAllUsers,
  getCurrentUser,
  getUserById,
  updateCurrentUser,
  updateUser,
};
