const notificationService = require('../services/notification-service');

class NotificationController {
  async getNotifications(req, res, next) {
    try {
      const data = await notificationService.getNotifications(req.user.id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req, res, next) {
    try {
      const data = await notificationService.markAsRead(
        req.params.notificationId,
        req.user.id
      );
      res.status(200).json({ success: true, data, message: 'Notification marked as read' });
    } catch (error) {
      next(error);
    }
  }

  async markAllAsRead(req, res, next) {
    try {
      const data = await notificationService.markAllAsRead(req.user.id);
      res.status(200).json({ success: true, data, message: 'All notifications marked as read' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new NotificationController();
