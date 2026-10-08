import { v4 as uuidv4 } from 'uuid';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getNotifications = () => {
  const data = localStorage.getItem('notifications');
  return data ? JSON.parse(data) : [];
};

const saveNotifications = (nots) => {
  localStorage.setItem('notifications', JSON.stringify(nots));
};

export const notificationService = {
  getMyNotifications: async (userId) => {
    await delay(300);
    return getNotifications().filter(n => n.userId === userId).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  createNotification: async (userId, type, title, message, related) => {
    const nots = getNotifications();
    nots.push({
      id: uuidv4(),
      userId,
      type,
      title,
      message,
      isRead: false,
      createdAt: new Date().toISOString(),
      ...related
    });
    saveNotifications(nots);
  },

  markAsRead: async (notificationId) => {
    await delay(200);
    const nots = getNotifications();
    const n = nots.find(n => n.id === notificationId);
    if (n) {
      n.isRead = true;
      saveNotifications(nots);
    }
  },

  markAllAsRead: async (userId) => {
    await delay(200);
    const nots = getNotifications();
    nots.forEach(n => {
      if (n.userId === userId) n.isRead = true;
    });
    saveNotifications(nots);
  }
};
