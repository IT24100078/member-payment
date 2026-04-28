import * as yup from "yup";

const exerciseSchema = yup.object().shape({
  name: yup.string().required("Exercise name is required").trim(),
  sets: yup.number().positive("Sets must be positive").nullable().typeError("Sets must be a number"),
  reps: yup.number().positive("Reps must be positive").nullable().typeError("Reps must be a number"),
  duration: yup.string().trim(),
  notes: yup.string().trim(),
});

export const workoutSchema = yup.object().shape({
  title: yup.string().required("Title is required").trim(),
  description: yup.string().trim(),
  goal: yup
    .string()
    .oneOf(
      ["weight_loss", "muscle_gain", "endurance", "flexibility", "general"],
      "Invalid goal"
    )
    .default("general"),
  daysPerWeek: yup
    .number()
    .positive("Days per week must be positive")
    .min(1, "At least 1 day per week")
    .max(7, "Maximum 7 days per week")
    .default(3)
    .typeError("Days per week must be a number"),
  exercises: yup.array().of(exerciseSchema),
});

export const assignWorkoutSchema = yup.object().shape({
  memberId: yup.string().required("Member ID is required"),
});