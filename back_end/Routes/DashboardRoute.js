const express = require("express");
const { getAdminDashboard, getSuperAdminDashboard } = require("../Controllers/DashboardController");
const { authorize, protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/admin", protect, authorize("admin", "superadmin"), getAdminDashboard);
router.get("/super-admin", protect, authorize("superadmin"), getSuperAdminDashboard);

module.exports = router;
