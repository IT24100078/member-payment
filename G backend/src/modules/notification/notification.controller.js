const notificationService = require("./notification.service");

const getAllNotifications = async (req, res) => {
  try {
    res.json(await notificationService.getAllNotifications());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getNotificationsByMember = async (req, res) => {
  try {
    res.json(
      await notificationService.getNotificationsByMember(req.params.memberId),
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteNotification = async (req, res) => {
  try {
    await notificationService.deleteNotification(req.params.id);
    res.json({ message: "Notification deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAllNotifications,
  getNotificationsByMember,
  deleteNotification,
};