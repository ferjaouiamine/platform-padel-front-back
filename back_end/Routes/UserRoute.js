const express = require("express");
const UserController = require("../Controllers/UserController");
const { attachUserIfPresent, authorize, protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/me", protect, UserController.getCurrentUser);
router.put("/me", protect, UserController.updateCurrentUser);
router.get("/", attachUserIfPresent, UserController.getAllUsers);
router.post("/", protect, authorize("admin", "superadmin"), UserController.createUser);
router.get("/:id", protect, UserController.getUserById);
router.put("/:id", protect, authorize("admin", "superadmin"), UserController.updateUser);
router.delete("/:id", protect, authorize("admin", "superadmin"), UserController.deleteUser);

module.exports = router;
