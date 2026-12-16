const reportService = require("./report.service");

exports.getBusinessReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportService.getBusinessReport({ startDate, endDate });
    res.json(report);
  } catch (error) {
    console.error("Report Error:", error);
    res.status(500).json({ message: "Failed to generate report" });
  }
};