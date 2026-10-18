const Notification = require('../models/Notification');
const { AppError } = require('../utils/error-handler');

class NotificationService {
  /**
   * GET /api/notifications
   * Returns current user's notifications sorted newest first with unreadCount.
   */
  async getNotifications(userId) {
    const query = { userId };

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 });

    const unreadCount = await Notification.countDocuments({
      userId,
      isRead: false,
    });

    const dtoList = notifications.map((n) => ({
      id: n._id,
      userId: n.userId,
      type: n.type,
      title: n.title,
      message: n.message,
      referenceType: n.referenceType,
      referenceId: n.referenceId,
      isRead: n.isRead,
      createdAt: n.createdAt,
      updatedAt: n.updatedAt,
    }));

    return {
      notifications: dtoList,
      unreadCount,
    };
  }

  /**
   * PATCH /api/notifications/:notificationId/read
   * Marks a specific notification owned by userId as read.
   */
  async markAsRead(notificationId, userId) {
    const notification = await Notification.findById(notificationId);
    if (!notification) {
      throw new AppError('Notification not found', 404);
    }

    if (notification.userId.toString() !== userId.toString()) {
      throw new AppError('Forbidden: You do not own this notification', 403);
    }

    notification.isRead = true;
    await notification.save();

    return {
      id: notification._id,
      userId: notification.userId,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      referenceType: notification.referenceType,
      referenceId: notification.referenceId,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
      updatedAt: notification.updatedAt,
    };
  }

  /**
   * PATCH /api/notifications/read-all
   * Marks all unread notifications of the current user as read.
   */
  async markAllAsRead(userId) {
    const result = await Notification.updateMany(
      { userId, isRead: false },
      { $set: { isRead: true } }
    );

    return {
      message: 'All notifications marked as read',
      modifiedCount: result.modifiedCount,
    };
  }

  /**
   * Helper to create a notification (used internally by other services)
   */
  async createNotification(userId, data) {
    const notification = await Notification.create({
      userId,
      type: data.type,
      title: data.title,
      message: data.message,
      referenceType: data.referenceType || null,
      referenceId: data.referenceId || null,
      isRead: false,
    });
    return notification;
  }
}

module.exports = new NotificationService();
