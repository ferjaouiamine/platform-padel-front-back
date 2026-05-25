const User = require("../Models/UserModel");
const { userToClient } = require("../utils/serializers");

const DEFAULT_AVATAR_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDBFizISg61qYMJxACliCIaGjEFh5bBbXO4QD7U9YoqSBn5pkcYg2e-wYlz3a3fzUKnwvbcIWG38fD9gmgXHO9YjQpsXFwzXw8UmCoi2dsS5hufG7LSmEGrDu5d1B8OViV2_xwiQuZ1W0zftFrHLGoVavFGhD8_Do_U8jMDW75I9XsPJCpDG-asSTjiT3VZpYP1fhMpovIdQLLledfkM44yddG8yQXXYRUqY4iAwIdhqt_DlyXY1ilevbKYdS81slmbrFbN8hX8MvE4";

function sendTokenResponse(user, statusCode, res) {
  const token = user.generateJWT();

  res.status(statusCode).json({
    success: true,
    token,
    data: userToClient(user),
  });
}

async function register(req, res, next) {
  try {
    const {
      prenom: rawPrenom = "",
      nom: rawNom = "",
      nomComplet = "",
      email,
      password,
      confirmPassword,
      passwordConfirmation,
      telephone = "",
      niveau = "Intermediaire",
      avatar = "",
    } = req.body;

    let prenom = String(rawPrenom || "").trim();
    let nom = String(rawNom || "").trim();

    if ((!prenom || !nom) && nomComplet) {
      const [firstPart = "", ...rest] = String(nomComplet).trim().split(/\s+/);
      prenom = prenom || firstPart;
      nom = nom || rest.join(" ") || firstPart;
    }

    if (!nom && prenom) {
      nom = prenom;
    }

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

    const user = await User.create({
      prenom,
      nom,
      email,
      motDePasse: password,
      telephone,
      niveau: niveau || "Intermediaire",
      avatar: avatar || DEFAULT_AVATAR_URL,
      role: "joueur",
    });

    return sendTokenResponse(user, 201, res);
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email et mot de passe requis",
      });
    }

    const user = await User.findOne({ email }).select("+motDePasse");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Identifiants invalides",
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Identifiants invalides",
      });
    }

    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: "Ce compte n'a pas acces a l'espace selectionne",
      });
    }

    if (typeof user.needsPasswordMigration === "function" && user.needsPasswordMigration()) {
      await user.upgradePasswordHash(password);
    }

    return sendTokenResponse(user, 200, res);
  } catch (error) {
    return next(error);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    return res.status(200).json({
      success: true,
      data: userToClient(user),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getMe,
  login,
  register,
};
