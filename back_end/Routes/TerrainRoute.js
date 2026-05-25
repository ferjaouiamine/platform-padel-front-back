const express = require("express");
const ctrl = require("../Controllers/TerrainController");
const { authorize, protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", ctrl.getAll);
router.get("/:id", ctrl.getById);
router.post("/", protect, authorize("admin", "superadmin"), ctrl.post);
router.put("/:id", protect, authorize("admin", "superadmin"), ctrl.put);
router.delete("/:id", protect, authorize("admin", "superadmin"), ctrl.remove);

module.exports = router;
