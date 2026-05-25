const Notification = require("../Models/Notification");
const { createNotification } = require("../services/notificationService");
const { notificationToClient } = require("../utils/serializers");

const ADMIN_ROLES = ["admin", "superadmin"];

async function getAll(req, res) {
  const query = {};

  if (!ADMIN_ROLES.includes(req.user.role) || req.query.scope === "me") {
    query.user = req.user._id;
  } else if (req.query.userId) {
    query.user = req.query.userId;
  }

  const notifications = await Notification.find(query).sort({ createdAt: -1 });

  return res.json({
    success: true,
    data: notifications.map(notificationToClient),
  });
}

async function post(req, res) {
  if (!req.body.userId || !req.body.title || !req.body.content) {
    return res.status(400).json({
      success: false,
      message: "userId, title et content sont requis",
    });
  }

  const notification = await createNotification({
    userId: req.body.userId,
    title: req.body.title,
    content: req.body.content,
    type: req.body.type || "system",
    link: req.body.link || "",
  });

  return res.status(201).json({
    success: true,
    data: notification,
  });
}

async function markAsRead(req, res) {
  const notification = await Notification.findById(req.params.id);
  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification introuvable",
    });
  }

  if (!ADMIN_ROLES.includes(req.user.role) && String(notification.user) !== String(req.user._id)) {
    return res.status(403).json({
      success: false,
      message: "Permissions insuffisantes",
    });
  }

  notification.isRead = true;
  await notification.save();

  return res.json({
    success: true,
    data: notificationToClient(notification),
  });
}

module.exports = {
  getAll,
  markAsRead,
  post,
};
