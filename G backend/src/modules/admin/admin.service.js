const bcrypt = require("bcryptjs");
const Admin = require("./admin.model");

const SALT_ROUNDS = 10;

const createAdmin = async (data) => {
  const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
  const admin = new Admin({ ...data, password: hashedPassword });
  return admin.save();
};

const getAllAdmins = async () => Admin.find().select("-password");

const getAdminById = async (id) => Admin.findById(id).select("-password");

const updateAdmin = async (id, data) => {
  if (data.password) {
    data.password = await bcrypt.hash(data.password, SALT_ROUNDS);
  }
  return Admin.findByIdAndUpdate(id, data, { new: true }).select("-password");
};

const deleteAdmin = async (id) => Admin.findByIdAndDelete(id);

const verifyAdmin = async (email, password) => {
  const admin = await Admin.findOne({ email });
  if (!admin) throw new Error("Admin not found");
  const isMatch = await bcrypt.compare(password, admin.password);
  if (!isMatch) throw new Error("Invalid credentials");
  return admin;
};

module.exports = {
  createAdmin,
  getAllAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin,
  verifyAdmin,
};