const express = require("express");
const ctrl = require("../Controllers/CoursController");
const { authorize, protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", protect, ctrl.getAll);
router.get("/:id", protect, ctrl.getById);
router.post("/", protect, authorize("coach", "admin", "superadmin"), ctrl.post);
router.put("/:id", protect, authorize("coach", "admin", "superadmin"), ctrl.put);
router.delete("/:id", protect, authorize("coach", "admin", "superadmin"), ctrl.remove);

module.exports = router;
