const nodemailer = require("nodemailer");

function isEmailDeliveryConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function parseClientOrigins() {
  return String(process.env.CLIENT_URL || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function getLoginUrl() {
  const [firstOrigin = "http://localhost:3000"] = parseClientOrigins();
  return `${firstOrigin.replace(/\/$/, "")}/connexion`;
}

function buildCoachWelcomeMail({ email, fullName, password }) {
  const loginUrl = getLoginUrl();
  const subject = "Votre compte coach Padel Booking a ete cree";
  const text = [
    `Bonjour ${fullName || "coach"},`,
    "",
    "Votre compte coach Padel Booking est pret.",
    "",
    `Email : ${email}`,
    `Mot de passe : ${password}`,
    `Connexion : ${loginUrl}`,
    "",
    "Nous vous recommandons de changer votre mot de passe apres votre premiere connexion.",
  ].join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#163b79;">
      <h2 style="margin-bottom:12px;">Bienvenue sur Padel Booking</h2>
      <p>Bonjour <strong>${fullName || "coach"}</strong>,</p>
      <p>Votre compte coach a ete cree avec succes.</p>
      <div style="background:#f4f7fb;border-radius:14px;padding:16px 18px;margin:18px 0;">
        <p style="margin:0 0 8px;"><strong>Email :</strong> ${email}</p>
        <p style="margin:0 0 8px;"><strong>Mot de passe :</strong> ${password}</p>
        <p style="margin:0;"><strong>Lien de connexion :</strong> <a href="${loginUrl}">${loginUrl}</a></p>
      </div>
      <p>Nous vous recommandons de changer votre mot de passe apres votre premiere connexion.</p>
    </div>
  `;

  return { html, subject, text };
}

function buildTransport() {
  if (!isEmailDeliveryConfigured()) {
    throw new Error("SMTP non configure. Impossible d'envoyer un e-mail reel.");
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  return nodemailer.createTransport({
    host,
    port,
    secure: String(process.env.SMTP_SECURE || "").toLowerCase() === "true" || port === 465,
    auth: {
      user,
      pass,
    },
  });
}

async function sendCoachAccountEmail({ email, fullName, password }) {
  if (!email || !password) {
    throw new Error("Adresse e-mail ou mot de passe manquant pour l'envoi du compte coach.");
  }

  const transporter = buildTransport();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER;
  const mail = buildCoachWelcomeMail({ email, fullName, password });

  const result = await transporter.sendMail({
    from: fromAddress,
    to: email,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });

  return {
    delivered: true,
    previewOnly: false,
    messageId: result?.messageId || "",
  };
}

module.exports = {
  isEmailDeliveryConfigured,
  sendCoachAccountEmail,
};
