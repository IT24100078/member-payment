const Report = require("./report.model");
const Member = require("../member/member.model");
const Membership = require("../membership/membership.model");
const {
  sendMonthlyReportEmail,
} = require("../notification/notification.service");

const generateMonthlyReport = async (adminId, adminEmail) => {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const startOfMonth = new Date(year, month - 1, 1);
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);

  const [
    totalMembers,
    newMembers,
    activeMemberships,
    expiredMemberships,
    revenueData,
  ] = await Promise.all([
    Member.countDocuments(),
    Member.countDocuments({
      createdAt: { $gte: startOfMonth, $lte: endOfMonth },
    }),
    Membership.countDocuments({ status: "active" }),
    Membership.countDocuments({ status: "expired" }),
    Membership.aggregate([
      {
        $match: {
          paymentStatus: "paid",
          createdAt: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      { $group: { _id: null, total: { $sum: "$price" } } },
    ]),
  ]);

  const totalRevenue = revenueData[0]?.total || 0;

  const summary = {
    totalMembers,
    newMembers,
    activeMemberships,
    expiredMemberships,
    totalRevenue,
  };

  const report = await Report.create({
    month,
    year,
    ...summary,
    generatedBy: adminId,
  });

  await sendMonthlyReportEmail(adminEmail, summary);

  return report;
};

const getAllReports = async () =>
  Report.find()
    .sort({ year: -1, month: -1 })
    .populate("generatedBy", "name email");

const getReportById = async (id) =>
  Report.findById(id).populate("generatedBy", "name email");

const deleteReport = async (id) => Report.findByIdAndDelete(id);

module.exports = {
  generateMonthlyReport,
  getAllReports,
  getReportById,
  deleteReport,
};