const mongoose = require("mongoose");
const crypto = require("node:crypto");
const { promisify } = require("node:util");
const jwt = require("jsonwebtoken");

const scryptAsync = promisify(crypto.scrypt);
const SCRYPT_KEY_LENGTH = 64;
const SCRYPT_SALT_LENGTH = 16;
const SCRYPT_PREFIX = "scrypt";

let legacyBcrypt = null;
try {
  legacyBcrypt = require("bcryptjs");
} catch (error) {
  legacyBcrypt = null;
}

function isLegacyBcryptHash(value = "") {
  return /^\$2[aby]\$/.test(value);
}

function isScryptHash(value = "") {
  return typeof value === "string" && value.startsWith(`${SCRYPT_PREFIX}$`);
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(SCRYPT_SALT_LENGTH).toString("hex");
  const derivedKey = await scryptAsync(password, salt, SCRYPT_KEY_LENGTH);

  return `${SCRYPT_PREFIX}$${salt}$${Buffer.from(derivedKey).toString("hex")}`;
}

async function verifyScryptPassword(password, storedHash) {
  const [, salt, expectedHex] = String(storedHash || "").split("$");
  if (!salt || !expectedHex) {
    return false;
  }

  const derivedKey = await scryptAsync(password, salt, SCRYPT_KEY_LENGTH);
  const expectedBuffer = Buffer.from(expectedHex, "hex");
  const derivedBuffer = Buffer.from(derivedKey);

  if (expectedBuffer.length !== derivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, derivedBuffer);
}

function slugify(value = "") {
  return value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function buildUniqueSlug(document) {
  const baseSlug =
    slugify(document.slug || [document.prenom, document.nom].filter(Boolean).join(" ")) ||
    `user-${String(document._id || new mongoose.Types.ObjectId())}`;

  let candidate = baseSlug;
  let suffix = 2;

  while (
    await document.constructor.exists({
      slug: candidate,
      _id: { $ne: document._id },
    })
  ) {
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

const UserSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    prenom: { type: String, trim: true, default: "" },
    slug: { type: String, unique: true, sparse: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    motDePasse: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: ["joueur", "coach", "admin", "superadmin"],
      default: "joueur",
    },
    telephone: { type: String, default: "" },
    club: { type: String, default: "" },
    ville: { type: String, default: "" },
    niveau: { type: String, default: "" },
    specialite: { type: String, default: "" },
    tarif: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    bio: { type: String, default: "" },
    avatar: { type: String, default: "" },
    statut: {
      type: String,
      enum: ["active", "leave", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

UserSchema.index({ role: 1, slug: 1 });

UserSchema.pre("validate", async function preValidate() {
  this.slug = await buildUniqueSlug(this);
});

UserSchema.pre("save", async function preSave() {
  if (!this.isModified("motDePasse")) {
    return;
  }

  if (isScryptHash(this.motDePasse) || isLegacyBcryptHash(this.motDePasse)) {
    return;
  }

  this.motDePasse = await hashPassword(this.motDePasse);
});

UserSchema.methods.needsPasswordMigration = function needsPasswordMigration() {
  return isLegacyBcryptHash(this.motDePasse);
};

UserSchema.methods.upgradePasswordHash = async function upgradePasswordHash(password) {
  this.motDePasse = password;
  await this.save();
};

UserSchema.methods.comparePassword = async function comparePassword(password) {
  if (isScryptHash(this.motDePasse)) {
    return verifyScryptPassword(password, this.motDePasse);
  }

  if (isLegacyBcryptHash(this.motDePasse) && legacyBcrypt) {
    return legacyBcrypt.compare(password, this.motDePasse);
  }

  return false;
};

UserSchema.methods.generateJWT = function generateJWT() {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

module.exports = mongoose.models.User || mongoose.model("User", UserSchema);
