const bcrypt = require("bcryptjs");
const Member = require("./member.model");

const SALT_ROUNDS = 10;

const calculateBMI = (weight, height) => {
  if (!weight || !height) return null;
  const heightInMeters = height / 100;
  return parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(2));
};

const createMember = async (data) => {
  data.password = await bcrypt.hash(data.password, SALT_ROUNDS);
  if (data.weight && data.height) {
    data.bmi = calculateBMI(data.weight, data.height);
  }
  const member = new Member(data);
  return member.save();
};

const getAllMembers = async () =>
  Member.find().select("-password").populate("workoutPlan");

const getMemberById = async (id) =>
  Member.findById(id).select("-password").populate("workoutPlan");

const updateMember = async (id, data) => {
  if (data.password) {
    data.password = await bcrypt.hash(data.password, SALT_ROUNDS);
  }
  if (data.weight && data.height) {
    data.bmi = calculateBMI(data.weight, data.height);
  }
  return Member.findByIdAndUpdate(id, data, { new: true })
    .select("-password")
    .populate("workoutPlan");
};

const deleteMember = async (id) => Member.findByIdAndDelete(id);

const verifyMember = async (email, password) => {
  const member = await Member.findOne({ email });
  if (!member) throw new Error("Member not found");
  const isMatch = await bcrypt.compare(password, member.password);
  if (!isMatch) throw new Error("Invalid credentials");
  return member;
};

module.exports = {
  createMember,
  getAllMembers,
  getMemberById,
  updateMember,
  deleteMember,
  verifyMember,
};