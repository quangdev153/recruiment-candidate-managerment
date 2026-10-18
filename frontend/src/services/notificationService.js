import { apiClient } from './api-client';

/**
 * Shared Notification Service
 * Aligned with final backend endpoints under /api/notifications/*
 */
export const notificationService = {
  /**
   * GET /api/notifications
   * Returns current user's notifications and unreadCount
   */
  getNotifications: async () => {
    try {
      const res = await apiClient.request('/notifications', {
        method: 'GET',
      });
      const data = res?.data !== undefined ? res.data : res;
      return {
        notifications: Array.isArray(data?.notifications) ? data.notifications : Array.isArray(data) ? data : [],
        unreadCount: typeof data?.unreadCount === 'number' ? data.unreadCount : 0,
      };
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return { notifications: [], unreadCount: 0 };
    }
  },

  /**
   * PATCH /api/notifications/:notificationId/read
   * Marks specific notification as read
   */
  markAsRead: async (notificationId) => {
    try {
      const res = await apiClient.request(`/notifications/${notificationId}/read`, {
        method: 'PATCH',
      });
      return res?.data !== undefined ? res.data : res;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  },

  /**
   * PATCH /api/notifications/read-all
   * Marks all current user's unread notifications as read
   */
  markAllAsRead: async () => {
    try {
      const res = await apiClient.request('/notifications/read-all', {
        method: 'PATCH',
      });
      return res?.data !== undefined ? res.data : res;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  },

  // ==========================================
  // BACKWARD COMPATIBILITY ALIASES
  // ==========================================
  getMyNotifications: async () => {
    const res = await notificationService.getNotifications();
    return res.notifications;
  },

  getNotificationById: async (notificationId) => {
    try {
      const res = await apiClient.request(`/notifications/${notificationId}`, {
        method: 'GET',
      });
      return res?.data !== undefined ? res.data : res;
    } catch (error) {
      console.error('Error fetching notification:', error);
      throw error;
    }
  },
};
