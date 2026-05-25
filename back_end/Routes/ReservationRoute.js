const express = require("express");
const ctrl = require("../Controllers/ReservationController");
const { protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(protect);
router.get("/", ctrl.getAll);
router.get("/:id", ctrl.getById);
router.post("/", ctrl.post);
router.put("/:id", ctrl.put);
router.delete("/:id", ctrl.remove);

module.exports = router;
