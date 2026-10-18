const adminService = require('../services/admin-service');

class AdminController {
  async getDashboard(req, res, next) {
    try {
      const data = await adminService.getDashboard();
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getUsers(req, res, next) {
    try {
      const data = await adminService.getUsers(req.query);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async updateUserStatus(req, res, next) {
    try {
      const data = await adminService.updateUserStatus(
        req.params.userId,
        req.user.id,
        req.body
      );
      res.status(200).json({
        success: true,
        data,
        message: `User account ${data.isActive ? 'activated' : 'deactivated'} successfully`,
      });
    } catch (error) {
      next(error);
    }
  }

  async getJobs(req, res, next) {
    try {
      const data = await adminService.getJobs(req.query);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async forceCloseJob(req, res, next) {
    try {
      const result = await adminService.forceCloseJob(req.params.jobId);
      res.status(200).json({
        success: true,
        data: result.job,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();
