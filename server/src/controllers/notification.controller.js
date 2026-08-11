import Notification from "../models/notification.model.js";
import { AppError } from "../middleware/error.middleware.js";

// GET /notifications
export async function listNotifications(req, res) {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .limit(100);
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  res.json({ notifications, unreadCount });
}

// PATCH /notifications/:id/read
export async function markAsRead(req, res) {
  const notification = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
  if (!notification) throw new AppError("Notification not found.", 404);

  notification.isRead = true;
  await notification.save();
  res.json({ notification });
}

// PATCH /notifications/read-all
export async function markAllAsRead(req, res) {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: "All notifications marked as read." });
}
