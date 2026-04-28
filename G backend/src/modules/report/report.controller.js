const reportService = require("./report.service");

const generateMonthlyReport = async (req, res) => {
  try {
    const { adminId, adminEmail } = req.body;
    const report = await reportService.generateMonthlyReport(
      adminId,
      adminEmail,
    );
    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getAllReports = async (req, res) => {
  try {
    res.json(await reportService.getAllReports());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getReportById = async (req, res) => {
  try {
    const report = await reportService.getReportById(req.params.id);
    if (!report) return res.status(404).json({ error: "Report not found" });
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteReport = async (req, res) => {
  try {
    await reportService.deleteReport(req.params.id);
    res.json({ message: "Report deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  generateMonthlyReport,
  getAllReports,
  getReportById,
  deleteReport,
};