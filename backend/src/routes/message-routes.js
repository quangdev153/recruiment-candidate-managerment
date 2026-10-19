const express = require('express');
const messageController = require('../controllers/message-controller');
const { authenticateToken, authorize } = require('../middlewares/auth-middleware');

const router = express.Router();

router.use(authenticateToken);

// Conversation by application endpoint (MUST precede /:conversationId)
router.post(
  '/application/:applicationId',
  authorize('CANDIDATE', 'RECRUITER'),
  messageController.getOrCreateConversationByApplication
);

// Conversation endpoints
router.get('/', messageController.getConversations);
router.get('/:conversationId', messageController.getConversationById);
router.get('/:conversationId/messages', messageController.getMessages);
router.post('/:conversationId/messages', messageController.sendMessage);
router.patch('/:conversationId/read', messageController.markConversationRead);

module.exports = router;
