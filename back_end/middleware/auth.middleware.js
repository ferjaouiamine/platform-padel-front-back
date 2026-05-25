const jwt = require("jsonwebtoken");
const User = require("../Models/UserModel");

function extractToken(req) {
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    return req.headers.authorization.split(" ")[1];
  }

  return null;
}

async function resolveUserFromRequest(req) {
  const token = extractToken(req);
  if (!token) {
    return null;
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return User.findById(decoded.id).select("+motDePasse");
}

async function protect(req, res, next) {
  try {
    const user = await resolveUserFromRequest(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Acces non autorise",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Token invalide ou expire",
    });
  }
}

async function attachUserIfPresent(req, res, next) {
  try {
    req.user = await resolveUserFromRequest(req);
    return next();
  } catch (error) {
    req.user = null;
    return next();
  }
}

function authorize(...roles) {
  const allowedRoles = roles.map((role) => String(role || "").trim().toLowerCase());

  return (req, res, next) => {
    const currentUserRole = String(req.user?.role || "")
      .trim()
      .toLowerCase();

    if (!req.user || !allowedRoles.includes(currentUserRole)) {
      return res.status(403).json({
        success: false,
        message: "Permissions insuffisantes",
      });
    }

    return next();
  };
}

module.exports = {
  attachUserIfPresent,
  authorize,
  protect,
};
