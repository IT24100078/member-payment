const Workout = require("./workout.model");
const Member = require("../member/member.model");
const { sendWorkoutAssignedEmail } = require("../notification/notification.service");

const createWorkout = async (data) => {
  const workout = new Workout(data);
  return workout.save();
};

const getAllWorkouts = async () =>
  Workout.find()
    .populate("assignedTo", "name email")
    .populate("createdBy", "name");

const getWorkoutById = async (id) =>
  Workout.findById(id)
    .populate("assignedTo", "name email")
    .populate("createdBy", "name");

const updateWorkout = async (id, data) =>
  Workout.findByIdAndUpdate(id, data, { new: true });

const deleteWorkout = async (id) => Workout.findByIdAndDelete(id);

const getWorkoutByMemberId = async (memberId) =>
  Workout.findOne({ assignedTo: memberId });

const assignWorkoutToMember = async (workoutId, memberId) => {
  const member = await Member.findById(memberId);
  if (!member) throw new Error("Member not found");
  
  await Member.findByIdAndUpdate(memberId, { workoutPlan: workoutId });
  const workout = await Workout.findByIdAndUpdate(
    workoutId,
    { $addToSet: { assignedTo: memberId } },
    { new: true },
  ).populate("assignedTo", "name email");

  await sendWorkoutAssignedEmail(workout, member);
  
  return workout;
};

const unassignWorkoutFromMember = async (workoutId, memberId) => {
  await Member.findByIdAndUpdate(memberId, { workoutPlan: null });
  return Workout.findByIdAndUpdate(
    workoutId,
    { $pull: { assignedTo: memberId } },
    { new: true },
  );
};

module.exports = {
  createWorkout,
  getAllWorkouts,
  getWorkoutById,
  getWorkoutByMemberId,
  updateWorkout,
  deleteWorkout,
  assignWorkoutToMember,
  unassignWorkoutFromMember,
};