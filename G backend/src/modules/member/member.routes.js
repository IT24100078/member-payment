const express = require("express");
const router = express.Router();
const ctrl = require("./member.controller");

router.post("/", ctrl.createMember);
router.post("/login", ctrl.loginMember);
router.get("/", ctrl.getAllMembers);
router.get("/:id", ctrl.getMemberById);
router.put("/:id", ctrl.updateMember);
router.delete("/:id", ctrl.deleteMember);

module.exports = router;