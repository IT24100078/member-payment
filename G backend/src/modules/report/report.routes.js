const express = require("express");
const router = express.Router();
const ctrl = require("./report.controller");

router.post("/generate", ctrl.generateMonthlyReport);
router.get("/", ctrl.getAllReports);
router.get("/:id", ctrl.getReportById);
router.delete("/:id", ctrl.deleteReport);

module.exports = router;