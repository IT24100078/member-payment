import * as yup from "yup";

export const memberSchema = yup.object().shape({
  name: yup.string().required("Name is required").trim(),
  email: yup
    .string()
    .required("Email is required")
    .email("Invalid email format")
    .lowercase(),
  phone: yup
    .string()
    .required("Phone is required")
    .matches(/^\d{10}$/, "Phone must be 10 digits"),
  password: yup
    .string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
  dob: yup.date().nullable(),
  address: yup.string().trim(),
  weight: yup
    .number()
    .positive("Weight must be positive")
    .nullable()
    .typeError("Weight must be a number"),
  height: yup
    .number()
    .positive("Height must be positive")
    .nullable()
    .typeError("Height must be a number"),
});

export const memberUpdateSchema = yup.object().shape({
  name: yup.string().required("Name is required").trim(),
  email: yup
    .string()
    .required("Email is required")
    .email("Invalid email format")
    .lowercase(),
  phone: yup
    .string()
    .required("Phone is required")
    .matches(/^\d{10}$/, "Phone must be 10 digits"),
  dob: yup.date().nullable(),
  address: yup.string().trim(),
  weight: yup
    .number()
    .positive("Weight must be positive")
    .nullable()
    .typeError("Weight must be a number"),
  height: yup
    .number()
    .positive("Height must be positive")
    .nullable()
    .typeError("Height must be a number"),
});

export const memberLoginSchema = yup.object().shape({
  email: yup
    .string()
    .required("Email is required")
    .email("Invalid email format")
    .lowercase(),
  password: yup.string().required("Password is required"),
});