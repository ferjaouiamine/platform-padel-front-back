const express = require("express");
const ctrl = require("../Controllers/AbsenceController");
const { authorize, protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(protect);
router.get("/", ctrl.getAll);
router.get("/:id", ctrl.getById);
router.post("/", authorize("coach", "admin", "superadmin"), ctrl.post);
router.put("/:id", authorize("coach", "admin", "superadmin"), ctrl.put);
router.delete("/:id", authorize("coach", "admin", "superadmin"), ctrl.remove);

module.exports = router;
