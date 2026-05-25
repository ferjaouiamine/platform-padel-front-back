const Notification = require("../Models/Notification");
const User = require("../Models/UserModel");
const { emitToUser } = require("../realtime/socketServer");
const { notificationToClient } = require("../utils/serializers");

async function createNotification({ userId, title, content, type = "system", link = "", metadata = {} }) {
  const notification = await Notification.create({
    user: userId,
    titre: title,
    contenu: content,
    type,
    link,
    metadata,
  });

  const payload = notificationToClient(notification);
  emitToUser(userId, "notification:new", payload);
  return payload;
}

async function createNotificationsForRoles(roles, payload) {
  const users = await User.find({ role: { $in: roles } }).select("_id");
  return Promise.all(users.map((user) => createNotification({ userId: user._id, ...payload })));
}

module.exports = {
  createNotification,
  createNotificationsForRoles,
};
