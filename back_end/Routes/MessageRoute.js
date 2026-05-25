const express = require("express");
const ctrl = require("../Controllers/MessageController");
const { protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(protect);
router.get("/", ctrl.getConversations);
router.get("/conversation/:userId", ctrl.getConversation);
router.post("/", ctrl.post);
router.patch("/conversation/:userId/read", ctrl.markConversationAsRead);

module.exports = router;
