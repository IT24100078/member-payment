require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");

const memberRoutes = require("./modules/member/member.routes");
const workoutRoutes = require("./modules/workout/workout.routes");
const membershipRoutes = require("./modules/membership/membership.routes");
const notificationRoutes = require("./modules/notification/notification.routes");
const reportRoutes = require("./modules/report/report.routes");
const adminRoutes = require("./modules/admin/admin.routes");

const app = express();

connectDB();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.use("/api/members", memberRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/memberships", membershipRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => res.send("🏋️ Gym Management API Running"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));