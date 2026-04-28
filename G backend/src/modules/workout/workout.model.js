const mongoose = require("mongoose");

const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sets: { type: Number },
  reps: { type: Number },
  duration: { type: String },
  notes: { type: String },
});

const workoutSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    goal: {
      type: String,
      enum: ["weight_loss", "muscle_gain", "endurance", "flexibility", "general"],
      default: "general",
    },
    daysPerWeek: { type: Number, default: 3 },
    exercises: [exerciseSchema],
    assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: "Member" }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Workout", workoutSchema);