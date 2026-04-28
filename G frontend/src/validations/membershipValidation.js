import * as yup from "yup";

export const membershipSchema = yup.object().shape({
  member: yup.string().required("Member ID is required"),
  planType: yup
    .string()
    .required("Plan type is required")
    .oneOf(["monthly", "yearly"], "Invalid plan type"),
});