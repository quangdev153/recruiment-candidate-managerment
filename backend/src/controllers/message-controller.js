const messageService = require('../services/message-service');

class MessageController {
  async getConversations(req, res, next) {
    try {
      const data = await messageService.getConversations(req.user.id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getConversationById(req, res, next) {
    try {
      const data = await messageService.getConversationById(
        req.params.conversationId,
        req.user.id
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getMessages(req, res, next) {
    try {
      const data = await messageService.getMessages(
        req.params.conversationId,
        req.user.id
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async sendMessage(req, res, next) {
    try {
      const data = await messageService.sendMessage(
        req.params.conversationId,
        req.user.id,
        req.body
      );
      res.status(201).json({ success: true, data, message: 'Message sent successfully' });
    } catch (error) {
      next(error);
    }
  }

  async markConversationRead(req, res, next) {
    try {
      const data = await messageService.markConversationRead(
        req.params.conversationId,
        req.user.id
      );
      res.status(200).json({ success: true, data, message: 'Conversation marked as read' });
    } catch (error) {
      next(error);
    }
  }

  async getOrCreateConversationByApplication(req, res, next) {
    try {
      const data = await messageService.getOrCreateConversationByApplication(
        req.params.applicationId,
        req.user
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MessageController();
