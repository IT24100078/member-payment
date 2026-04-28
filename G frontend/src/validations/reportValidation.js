import * as yup from "yup";

export const generateReportSchema = yup.object().shape({
  adminId: yup.string().required("Admin ID is required"),
  adminEmail: yup
    .string()
    .required("Admin email is required")
    .email("Invalid email format")
    .lowercase(),
});