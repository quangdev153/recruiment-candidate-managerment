const express = require('express');
const candidateController = require('../controllers/candidate-controller');
const { authenticateToken, authorize } = require('../middlewares/auth-middleware');
const upload = require('../utils/file-upload');

const router = express.Router();

// Guard all candidate endpoints with authenticateToken and authorize('CANDIDATE')
router.use(authenticateToken, authorize('CANDIDATE'));

// 1. Dashboard
router.get('/dashboard', candidateController.getDashboard);

// 2. Profile
router.get('/profile', candidateController.getProfile);
router.put('/profile', candidateController.updateProfile);

// 3. CVs
router.get('/cvs', candidateController.getCVs);
router.post('/cvs', upload.single('file'), candidateController.createCV);
router.patch('/cvs/:cvId/primary', candidateController.setPrimaryCV);
router.delete('/cvs/:cvId', candidateController.deleteCV);

// 4. Recommended Jobs
router.get('/recommended-jobs', candidateController.getRecommendedJobs);

// 5. Saved Jobs
router.post('/saved-jobs/:jobId', candidateController.saveJob);
router.get('/saved-jobs', candidateController.getSavedJobs);
router.delete('/saved-jobs/:jobId', candidateController.unsaveJob);

// 6. Applications
router.get('/applications', candidateController.getApplications);
router.get('/applications/:applicationId', candidateController.getApplicationDetails);
router.patch('/applications/:applicationId/offer-response', candidateController.respondToOffer);

// 7. Interviews (Read-Only)
router.get('/interviews', candidateController.getInterviews);

module.exports = router;
