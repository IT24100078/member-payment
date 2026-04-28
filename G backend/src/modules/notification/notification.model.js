const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: String, required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "registration",
        "membership_expiry",
        "membership_renewal",
        "monthly_report",
        "workout_assigned",
        "general",
      ],
      default: "general",
    },
    status: {
      type: String,
      enum: ["sent", "failed"],
      default: "sent",
    },
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Notification", notificationSchema);