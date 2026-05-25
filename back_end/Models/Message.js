const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    contenu: { type: String, required: true, trim: true },
    conversationKey: { type: String, required: true, index: true },
    readAt: { type: Date, default: null },
  },
  { timestamps: true }
);

MessageSchema.index({ conversationKey: 1, createdAt: -1 });

MessageSchema.statics.buildConversationKey = function buildConversationKey(firstUserId, secondUserId) {
  return [String(firstUserId), String(secondUserId)].sort().join(":");
};

module.exports = mongoose.models.Message || mongoose.model("Message", MessageSchema);
