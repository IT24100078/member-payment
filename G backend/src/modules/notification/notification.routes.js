const express = require("express");
const router = express.Router();
const ctrl = require("./notification.controller");

router.get("/", ctrl.getAllNotifications);
router.get("/member/:memberId", ctrl.getNotificationsByMember);
router.delete("/:id", ctrl.deleteNotification);

module.exports = router;