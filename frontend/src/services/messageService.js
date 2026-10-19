import { apiClient } from './api-client';

/**
 * Shared Messaging Service
 * Aligned with final backend endpoints under /api/conversations/*
 */
export const messageService = {
  /**
   * GET /api/conversations
   * Returns list of conversations for current user
   */
  getConversations: async () => {
    try {
      const res = await apiClient.request('/conversations', {
        method: 'GET',
      });
      const data = res?.data !== undefined ? res.data : res;
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Error fetching conversations:', error);
      return [];
    }
  },

  /**
   * GET /api/conversations/:id
   * Returns conversation detail and safe participant context
   */
  getConversationById: async (conversationId) => {
    try {
      const res = await apiClient.request(`/conversations/${conversationId}`, {
        method: 'GET',
      });
      return res?.data !== undefined ? res.data : res;
    } catch (error) {
      console.error('Error fetching conversation detail:', error);
      throw error;
    }
  },

  /**
   * GET /api/conversations/:conversationId/messages
   * Returns messages ordered oldest -> newest
   */
  getMessages: async (conversationId) => {
    try {
      const res = await apiClient.request(`/conversations/${conversationId}/messages`, {
        method: 'GET',
      });
      const data = res?.data !== undefined ? res.data : res;
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  },

  /**
   * POST /api/conversations/:conversationId/messages
   * Sends a new message in conversation
   */
  sendMessage: async (conversationId, contentOrPayload, ...rest) => {
    try {
      // Accommodate both sendMessage(convId, content) and legacy sendMessage(convId, senderId, recipientId, content)
      let text = '';
      if (typeof contentOrPayload === 'string') {
        text = contentOrPayload;
      } else if (contentOrPayload && typeof contentOrPayload.content === 'string') {
        text = contentOrPayload.content;
      } else if (contentOrPayload && typeof contentOrPayload.text === 'string') {
        text = contentOrPayload.text;
      } else if (rest.length > 0) {
        // Legacy: (convId, senderId, recipientId, messageText)
        const lastArg = rest[rest.length - 1];
        if (typeof lastArg === 'string') {
          text = lastArg;
        }
      }

      const res = await apiClient.request(`/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content: text }),
      });
      return res?.data !== undefined ? res.data : res;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  /**
   * PATCH /api/conversations/:conversationId/read
   * Marks unread messages in conversation as read
   */
  markConversationRead: async (conversationId) => {
    try {
      const res = await apiClient.request(`/conversations/${conversationId}/read`, {
        method: 'PATCH',
      });
      return res?.data !== undefined ? res.data : res;
    } catch (error) {
      console.error('Error marking conversation read:', error);
      throw error;
    }
  },

  /**
   * POST /api/conversations/application/:applicationId
   * Gets or creates conversation for a specific application
   */
  getOrCreateConversationByApplication: async (applicationId) => {
    try {
      const res = await apiClient.request(`/conversations/application/${applicationId}`, {
        method: 'POST',
      });
      const data = res?.data !== undefined ? res.data : res;
      return data?.conversation || data;
    } catch (error) {
      console.error('Error getting or creating conversation for application:', error);
      throw error;
    }
  },

  // ==========================================
  // BACKWARD COMPATIBILITY ALIASES
  // ==========================================
  getMyConversations: async () => {
    return messageService.getConversations();
  },

  getConversationMessages: async (conversationId) => {
    return messageService.getMessages(conversationId);
  },

  markAsRead: async (conversationId) => {
    return messageService.markConversationRead(conversationId);
  },

  markConversationAsRead: async (conversationId) => {
    return messageService.markConversationRead(conversationId);
  },
};
