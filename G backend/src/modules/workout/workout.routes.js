const express = require("express");
const router = express.Router();
const ctrl = require("./workout.controller");

router.post("/", ctrl.createWorkout);
router.get("/", ctrl.getAllWorkouts);
router.get("/member/:memberId", ctrl.getWorkoutByMemberId);
router.get("/:id", ctrl.getWorkoutById);
router.put("/:id", ctrl.updateWorkout);
router.delete("/:id", ctrl.deleteWorkout);
router.post("/:id/assign", ctrl.assignWorkout);
router.post("/:id/unassign", ctrl.unassignWorkout);

module.exports = router;