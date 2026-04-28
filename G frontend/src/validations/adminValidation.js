import * as yup from "yup";

export const adminSchema = yup.object().shape({
  name: yup.string().required("Name is required").trim(),
  email: yup
    .string()
    .required("Email is required")
    .email("Invalid email format")
    .lowercase(),
  password: yup
    .string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export const loginSchema = yup.object().shape({
  email: yup
    .string()
    .required("Email is required")
    .email("Invalid email format")
    .lowercase(),
  password: yup.string().required("Password is required"),
});