require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../src/modules/admin/admin.model");

const SALT_ROUNDS = 10;

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("✅ Connected to MongoDB");

    await Admin.deleteOne({ email: "admin@fitnessisland.lk" });

    const hashedPassword = await bcrypt.hash("Admin@1234", SALT_ROUNDS);

    const admin = await Admin.create({
      name: "Super Admin",
      email: "admin@fitnessisland.lk",
      password: hashedPassword,
      role: "admin",
    });

    console.log("🌱 Admin seeded successfully:");
    console.log("   Email    :", admin.email);
    console.log("   Password : Admin@1234");
    console.log("   ID       :", admin._id);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
};

seedAdmin();