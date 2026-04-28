const workoutService = require("./workout.service");

const createWorkout = async (req, res) => {
  try {
    const workout = await workoutService.createWorkout(req.body);
    res.status(201).json(workout);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const getAllWorkouts = async (req, res) => {
  try {
    res.json(await workoutService.getAllWorkouts());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getWorkoutById = async (req, res) => {
  try {
    const workout = await workoutService.getWorkoutById(req.params.id);
    if (!workout) return res.status(404).json({ error: "Workout not found" });
    res.json(workout);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateWorkout = async (req, res) => {
  try {
    const workout = await workoutService.updateWorkout(req.params.id, req.body);
    res.json(workout);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteWorkout = async (req, res) => {
  try {
    await workoutService.deleteWorkout(req.params.id);
    res.json({ message: "Workout deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getWorkoutByMemberId = async (req, res) => {
  try {
    const workout = await workoutService.getWorkoutByMemberId(req.params.memberId);
    if (!workout) return res.status(404).json({ error: "No workout assigned" });
    res.json(workout);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const assignWorkout = async (req, res) => {
  try {
    const { memberId } = req.body;
    const result = await workoutService.assignWorkoutToMember(
      req.params.id,
      memberId,
    );
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const unassignWorkout = async (req, res) => {
  try {
    const { memberId } = req.body;
    const result = await workoutService.unassignWorkoutFromMember(
      req.params.id,
      memberId,
    );
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  createWorkout,
  getAllWorkouts,
  getWorkoutById,
  getWorkoutByMemberId,
  updateWorkout,
  deleteWorkout,
  assignWorkout,
  unassignWorkout,
};