const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    dob: { type: Date },
    address: { type: String },
    weight: { type: Number },
    height: { type: Number },
    bmi: { type: Number },
    password: { type: String, required: true },
    membershipStatus: {
      type: String,
      enum: ["active", "inactive", "expired"],
      default: "inactive",
    },
    workoutPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workout",
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Member", memberSchema);