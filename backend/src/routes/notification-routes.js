const express = require('express');
const notificationController = require('../controllers/notification-controller');
const { authenticateToken } = require('../middlewares/auth-middleware');

const router = express.Router();

router.use(authenticateToken);

router.get('/', notificationController.getNotifications);
router.patch('/read-all', notificationController.markAllAsRead);
router.patch('/:notificationId/read', notificationController.markAsRead);

// Backward compatibility routes if any
router.put('/:notificationId', notificationController.markAsRead);

module.exports = router;
