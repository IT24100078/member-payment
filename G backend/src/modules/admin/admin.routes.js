const express = require("express");
const router = express.Router();
const ctrl = require("./admin.controller");

router.post("/", ctrl.createAdmin);
router.post("/login", ctrl.loginAdmin);
router.get("/", ctrl.getAllAdmins);
router.get("/:id", ctrl.getAdminById);
router.put("/:id", ctrl.updateAdmin);
router.delete("/:id", ctrl.deleteAdmin);

module.exports = router;