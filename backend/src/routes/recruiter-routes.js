const express = require('express');
const recruiterController = require('../controllers/recruiter-controller');
const { authenticateToken, authorize } = require('../middlewares/auth-middleware');

const router = express.Router();

// Guard all recruiter endpoints: must be authenticated and have role RECRUITER
router.use(authenticateToken, authorize('RECRUITER'));

// 1. Dashboard
router.get('/dashboard', recruiterController.getDashboard);

// 2. Profile
router.get('/profile', recruiterController.getProfile);
router.put('/profile', recruiterController.updateProfile);

// 3. Jobs
router.get('/jobs', recruiterController.getJobs);
router.post('/jobs', recruiterController.createJob);
router.get('/jobs/:jobId', recruiterController.getJobDetail);
router.put('/jobs/:jobId', recruiterController.updateJob);
router.patch('/jobs/:jobId/status', recruiterController.updateJobStatus);

// 4. Applications
router.get('/applications', recruiterController.getApplications);
router.get('/applications/:applicationId', recruiterController.getApplicationDetail);
router.patch('/applications/:applicationId/status', recruiterController.updateApplicationStatus);

// 5. Pipeline
router.get('/pipeline', recruiterController.getPipeline);

// 6. Candidates
router.get('/candidates', recruiterController.getCandidates);
router.get('/candidates/:candidateId', recruiterController.getCandidateProfile);

// 7. Interviews
router.get('/interviews', recruiterController.getInterviews);
router.post('/interviews', recruiterController.scheduleInterview);
router.patch('/interviews/:interviewId/status', recruiterController.updateInterviewStatus);

module.exports = router;
