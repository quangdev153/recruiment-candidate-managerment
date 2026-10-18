const express = require('express');
const adminController = require('../controllers/admin-controller');
const { authenticateToken, authorize } = require('../middlewares/auth-middleware');

const router = express.Router();

// Protect all routes - ADMIN role only
router.use(authenticateToken, authorize('ADMIN'));

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.getUsers);
router.patch('/users/:userId/status', adminController.updateUserStatus);
router.get('/jobs', adminController.getJobs);
router.patch('/jobs/:jobId/close', adminController.forceCloseJob);

module.exports = router;
