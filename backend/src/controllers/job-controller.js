const jobService = require('../services/job-service');

class JobController {
  async getJobs(req, res, next) {
    try {
      const result = await jobService.getJobs(req.query);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getJobDetails(req, res, next) {
    try {
      const job = await jobService.getJobDetails(req.params.jobId);
      res.json({
        success: true,
        data: job,
      });
    } catch (error) {
      next(error);
    }
  }

  async applyJob(req, res, next) {
    try {
      const result = await jobService.applyJob(req.params.jobId, req.user.id, req.body);
      res.status(201).json({
        success: true,
        data: result,
        message: 'Application submitted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new JobController();
