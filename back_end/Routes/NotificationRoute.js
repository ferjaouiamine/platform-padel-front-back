const express = require("express");
const ctrl = require("../Controllers/NotificationController");
const { authorize, protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(protect);
router.get("/", ctrl.getAll);
router.post("/", authorize("admin", "superadmin"), ctrl.post);
router.patch("/:id/read", ctrl.markAsRead);

module.exports = router;
