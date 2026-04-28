const { sendEmail } = require("../../config/mailer");
const Notification = require("./notification.model");

const sendAndLog = async ({ to, subject, html, type, memberId = null }) => {
  let status = "sent";
  try {
    await sendEmail({ to, subject, html });
  } catch {
    status = "failed";
  }
  return Notification.create({
    recipient: to,
    subject,
    body: html,
    type,
    status,
    memberId,
  });
};

const sendWelcomeEmail = async (member) => {
  return sendAndLog({
    to: member.email,
    subject: "Welcome to FitnessIsland!",
    html: `
      <h2>Welcome, ${member.name}!</h2>
      <p>Your membership account has been created successfully.</p>
      <p>Start your fitness journey today!</p>
    `,
    type: "registration",
    memberId: member._id,
  });
};

const sendExpiryReminder = async (member, expiryDate) => {
  return sendAndLog({
    to: member.email,
    subject: "Your Membership is Expiring Soon",
    html: `
      <h2>Hi ${member.name},</h2>
      <p>Your membership will expire on <strong>${new Date(expiryDate).toDateString()}</strong>.</p>
      <p>Please renew to continue enjoying FitnessIsland services.</p>
    `,
    type: "membership_expiry",
    memberId: member._id,
  });
};

const sendRenewalConfirmation = async (member, planType, endDate) => {
  return sendAndLog({
    to: member.email,
    subject: "Membership Renewed Successfully",
    html: `
      <h2>Hi ${member.name},</h2>
      <p>Your <strong>${planType}</strong> membership has been renewed.</p>
      <p>Valid until: <strong>${new Date(endDate).toDateString()}</strong></p>
      <p>Thank you for staying with FitnessIsland!</p>
    `,
    type: "membership_renewal",
    memberId: member._id,
  });
};

const sendMonthlyReportEmail = async (adminEmail, reportSummary) => {
  return sendAndLog({
    to: adminEmail,
    subject: `Monthly Report — ${new Date().toLocaleString("default", { month: "long", year: "numeric" })}`,
    html: `
      <h2>Monthly Gym Report</h2>
      <table border="1" cellpadding="8" cellspacing="0">
        <tr><td><b>Total Members</b></td><td>${reportSummary.totalMembers}</td></tr>
        <tr><td><b>Active Memberships</b></td><td>${reportSummary.activeMemberships}</td></tr>
        <tr><td><b>Expired Memberships</b></td><td>${reportSummary.expiredMemberships}</td></tr>
        <tr><td><b>New Members This Month</b></td><td>${reportSummary.newMembers}</td></tr>
        <tr><td><b>Total Revenue (LKR)</b></td><td>${reportSummary.totalRevenue}</td></tr>
      </table>
    `,
    type: "monthly_report",
  });
};

const sendWorkoutAssignedEmail = async (workout, member) => {
  return sendAndLog({
    to: member.email,
    subject: `New Workout Assigned: ${workout.title}`,
    html: `
      <h2>Hi ${member.name},</h2>
      <p>A new workout plan has been assigned to you!</p>
      <h3>${workout.title}</h3>
      <p><strong>Goal:</strong> ${workout.goal?.replace("_", " ")}</p>
      <p><strong>Days per week:</strong> ${workout.daysPerWeek}</p>
      ${workout.description ? `<p><strong>Description:</strong> ${workout.description}</p>` : ""}
      <p>Log in to your portal to view the full workout plan.</p>
      <p>Stay fit!</p>
    `,
    type: "workout_assigned",
    memberId: member._id,
  });
};

const getAllNotifications = async () =>
  Notification.find()
    .sort({ createdAt: -1 })
    .populate("memberId", "name email");

const getNotificationsByMember = async (memberId) =>
  Notification.find({ memberId }).sort({ createdAt: -1 });

const deleteNotification = async (id) => Notification.findByIdAndDelete(id);

module.exports = {
  sendWelcomeEmail,
  sendExpiryReminder,
  sendRenewalConfirmation,
  sendMonthlyReportEmail,
  sendWorkoutAssignedEmail,
  getAllNotifications,
  getNotificationsByMember,
  deleteNotification,
};