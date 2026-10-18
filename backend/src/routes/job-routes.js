const express = require('express');
const jobController = require('../controllers/job-controller');
const { authenticateToken, authorize } = require('../middlewares/auth-middleware');

const router = express.Router();

// Public routes
router.get('/', jobController.getJobs);
router.get('/:jobId', jobController.getJobDetails);

// Candidate application submission
router.post('/:jobId/applications', authenticateToken, authorize('CANDIDATE'), jobController.applyJob);

module.exports = router;
