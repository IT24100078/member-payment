const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    totalMembers: { type: Number, default: 0 },
    newMembers: { type: Number, default: 0 },
    activeMemberships: { type: Number, default: 0 },
    expiredMemberships: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Report", reportSchema);