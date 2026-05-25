const Message = require("../Models/Message");
const User = require("../Models/UserModel");
const { createNotification } = require("../services/notificationService");
const { emitToUsers } = require("../realtime/socketServer");
const { messageToClient, userToClient } = require("../utils/serializers");

async function getConversations(req, res) {
  const messages = await Message.find({
    $or: [{ sender: req.user._id }, { recipient: req.user._id }],
  })
    .populate("sender")
    .populate("recipient")
    .sort({ createdAt: -1 });

  const byConversation = new Map();

  messages.forEach((message) => {
    const serialized = messageToClient(message);
    const otherParticipant =
      serialized.senderId === String(req.user._id) ? serialized.recipient : serialized.sender;

    if (!otherParticipant) {
      return;
    }

    if (!byConversation.has(serialized.conversationKey)) {
      byConversation.set(serialized.conversationKey, {
        conversationKey: serialized.conversationKey,
        participant: otherParticipant,
        lastMessage: serialized,
        unreadCount: 0,
      });
    }

    if (!serialized.readAt && serialized.recipientId === String(req.user._id)) {
      const current = byConversation.get(serialized.conversationKey);
      current.unreadCount += 1;
    }
  });

  return res.json({
    success: true,
    data: Array.from(byConversation.values()),
  });
}

async function getConversation(req, res) {
  const otherUser = await User.findById(req.params.userId);
  if (!otherUser) {
    return res.status(404).json({
      success: false,
      message: "Interlocuteur introuvable",
    });
  }

  const conversationKey = Message.buildConversationKey(req.user._id, req.params.userId);
  const messages = await Message.find({ conversationKey })
    .populate("sender")
    .populate("recipient")
    .sort({ createdAt: 1 });

  await Message.updateMany(
    {
      conversationKey,
      recipient: req.user._id,
      readAt: null,
    },
    {
      $set: { readAt: new Date() },
    }
  );

  return res.json({
    success: true,
    data: {
      participant: userToClient(otherUser),
      messages: messages.map(messageToClient),
    },
  });
}

async function post(req, res) {
  const { recipientId, content } = req.body;
  if (!recipientId || !content) {
    return res.status(400).json({
      success: false,
      message: "Destinataire et contenu requis",
    });
  }

  const recipient = await User.findById(recipientId);
  if (!recipient) {
    return res.status(404).json({
      success: false,
      message: "Destinataire introuvable",
    });
  }

  const message = await Message.create({
    sender: req.user._id,
    recipient: recipientId,
    contenu: content,
    conversationKey: Message.buildConversationKey(req.user._id, recipientId),
  });

  const populated = await Message.findById(message._id).populate("sender").populate("recipient");
  const serialized = messageToClient(populated);

  emitToUsers([req.user._id, recipientId], "message:new", serialized);

  await createNotification({
    userId: recipientId,
    title: "Nouveau message",
    content: `${req.user.prenom || ""} ${req.user.nom || ""}`.trim() + " vous a envoye un message.",
    type: "message",
    link: req.user.role === "coach" ? "/joueur/messagerie" : "/coach/messagerie",
  });

  return res.status(201).json({
    success: true,
    data: serialized,
  });
}

async function markConversationAsRead(req, res) {
  const conversationKey = Message.buildConversationKey(req.user._id, req.params.userId);
  await Message.updateMany(
    {
      conversationKey,
      recipient: req.user._id,
      readAt: null,
    },
    {
      $set: { readAt: new Date() },
    }
  );

  return res.json({
    success: true,
  });
}

module.exports = {
  getConversation,
  getConversations,
  markConversationAsRead,
  post,
};
