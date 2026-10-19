const recruiterService = require('../services/recruiter-service');

class RecruiterController {
  // ==========================================
  // PROFILE
  // ==========================================

  async getProfile(req, res, next) {
    try {
      const profile = await recruiterService.getProfile(req.user.id);
      res.json({ success: true, data: profile });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const updatedProfile = await recruiterService.updateProfile(req.user.id, req.body);
      res.json({ success: true, data: updatedProfile, message: 'Profile updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // JOBS
  // ==========================================

  async getJobs(req, res, next) {
    try {
      const { page, limit, status, search, employmentType, workplaceType, experienceLevel } = req.query;
      const result = await recruiterService.getRecruiterJobs(req.user.id, {
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 20,
        status,
        search,
        employmentType,
        workplaceType,
        experienceLevel,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createJob(req, res, next) {
    try {
      const job = await recruiterService.createJob(req.user.id, req.body);
      res.status(201).json({ success: true, data: job, message: 'Job created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getJobDetail(req, res, next) {
    try {
      const job = await recruiterService.getJobDetail(req.params.jobId, req.user.id);
      res.json({ success: true, data: job });
    } catch (error) {
      next(error);
    }
  }

  async updateJob(req, res, next) {
    try {
      const job = await recruiterService.updateJob(req.params.jobId, req.user.id, req.body);
      res.json({ success: true, data: job, message: 'Job updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  async updateJobStatus(req, res, next) {
    try {
      const { status } = req.body;
      const job = await recruiterService.updateJobStatus(req.params.jobId, req.user.id, status);
      res.json({ success: true, data: job, message: 'Job status updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // APPLICATIONS
  // ==========================================

  async getApplications(req, res, next) {
    try {
      const { page, limit, status, jobId, search } = req.query;
      const result = await recruiterService.getApplications(req.user.id, {
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 20,
        status,
        jobId,
        search,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getApplicationDetail(req, res, next) {
    try {
      const result = await recruiterService.getApplicationDetail(req.params.applicationId, req.user.id);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateApplicationStatus(req, res, next) {
    try {
      const result = await recruiterService.updateApplicationStatus(
        req.params.applicationId,
        req.user.id,
        req.body
      );
      res.json({ success: true, data: result, message: 'Application status updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // PIPELINE
  // ==========================================

  async getPipeline(req, res, next) {
    try {
      const { jobId } = req.query;
      const result = await recruiterService.getPipeline(req.user.id, { jobId });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // CANDIDATES
  // ==========================================

  async getCandidates(req, res, next) {
    try {
      const { page, limit, search, skills } = req.query;
      const result = await recruiterService.getCandidates({
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 20,
        search,
        skills,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getCandidateProfile(req, res, next) {
    try {
      const candidateId = req.params.candidateId;
      const result = await recruiterService.getCandidateProfile(candidateId);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // INTERVIEWS
  // ==========================================

  async getInterviews(req, res, next) {
    try {
      const { status, type, page, limit } = req.query;
      const result = await recruiterService.getInterviews(req.user.id, {
        status,
        type,
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 20,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async scheduleInterview(req, res, next) {
    try {
      const interview = await recruiterService.scheduleInterview(req.user.id, req.body);
      res.status(201).json({
        success: true,
        data: interview,
        message: 'Interview scheduled successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async updateInterviewStatus(req, res, next) {
    try {
      const result = await recruiterService.updateInterviewStatus(
        req.params.interviewId,
        req.user.id,
        req.body
      );
      res.json({ success: true, data: result, message: 'Interview status updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // DASHBOARD
  // ==========================================

  async getDashboard(req, res, next) {
    try {
      const stats = await recruiterService.getDashboard(req.user.id);
      res.json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  }
}

const recruiterController = new RecruiterController();

// Bind methods
recruiterController.getProfile = recruiterController.getProfile.bind(recruiterController);
recruiterController.updateProfile = recruiterController.updateProfile.bind(recruiterController);
recruiterController.getJobs = recruiterController.getJobs.bind(recruiterController);
recruiterController.createJob = recruiterController.createJob.bind(recruiterController);
recruiterController.getJobDetail = recruiterController.getJobDetail.bind(recruiterController);
recruiterController.updateJob = recruiterController.updateJob.bind(recruiterController);
recruiterController.updateJobStatus = recruiterController.updateJobStatus.bind(recruiterController);
recruiterController.getApplications = recruiterController.getApplications.bind(recruiterController);
recruiterController.getApplicationDetail = recruiterController.getApplicationDetail.bind(recruiterController);
recruiterController.updateApplicationStatus = recruiterController.updateApplicationStatus.bind(recruiterController);
recruiterController.getPipeline = recruiterController.getPipeline.bind(recruiterController);
recruiterController.getCandidates = recruiterController.getCandidates.bind(recruiterController);
recruiterController.getCandidateProfile = recruiterController.getCandidateProfile.bind(recruiterController);
recruiterController.getInterviews = recruiterController.getInterviews.bind(recruiterController);
recruiterController.scheduleInterview = recruiterController.scheduleInterview.bind(recruiterController);
recruiterController.updateInterviewStatus = recruiterController.updateInterviewStatus.bind(recruiterController);
recruiterController.getDashboard = recruiterController.getDashboard.bind(recruiterController);

module.exports = recruiterController;
