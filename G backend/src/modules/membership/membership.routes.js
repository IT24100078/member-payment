const express = require("express");
const router = express.Router();
const ctrl = require("./membership.controller");

router.post("/", ctrl.createMembership);
router.get("/", ctrl.getAllMemberships);
router.get("/:id", ctrl.getMembershipById);
router.get("/member/:memberId", ctrl.getMembershipByMember);
router.put("/:id", ctrl.updateMembership);
router.delete("/:id", ctrl.deleteMembership);
router.post("/expire-check", ctrl.expireMemberships);

module.exports = router;