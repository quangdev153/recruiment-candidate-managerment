const candidateService = require('../services/candidate-service');

class CandidateController {
  // ==========================================
  // DASHBOARD
  // ==========================================
  async getDashboard(req, res, next) {
    try {
      const data = await candidateService.getDashboard(req.user.id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // PROFILE
  // ==========================================
  async getProfile(req, res, next) {
    try {
      const data = await candidateService.getProfile(req.user.id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const data = await candidateService.updateProfile(req.user.id, req.body);
      res.json({ success: true, data, message: 'Profile updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // CVS
  // ==========================================
  async getCVs(req, res, next) {
    try {
      const data = await candidateService.getCVs(req.user.id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async createCV(req, res, next) {
    try {
      let cvData;
      if (req.file) {
        cvData = {
          fileName: req.file.originalname,
          fileUrl: `/uploads/cvs/${req.user.id}/${req.file.filename}`,
          fileSize: req.file.size,
          fileType: req.file.mimetype,
          isPrimary: req.body.isPrimary === 'true' || req.body.isPrimary === true,
        };
      } else {
        cvData = {
          fileName: req.body.fileName,
          fileUrl: req.body.fileUrl,
          fileSize: req.body.fileSize,
          fileType: req.body.fileType,
          isPrimary: req.body.isPrimary === 'true' || req.body.isPrimary === true,
        };
      }

      const data = await candidateService.createCV(req.user.id, cvData);
      res.status(201).json({ success: true, data, message: 'CV uploaded successfully' });
    } catch (error) {
      next(error);
    }
  }

  async setPrimaryCV(req, res, next) {
    try {
      const data = await candidateService.setPrimaryCV(req.user.id, req.params.cvId);
      res.json({ success: true, data, message: 'Primary CV updated' });
    } catch (error) {
      next(error);
    }
  }

  async deleteCV(req, res, next) {
    try {
      const data = await candidateService.deleteCV(req.user.id, req.params.cvId);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // RECOMMENDED JOBS
  // ==========================================
  async getRecommendedJobs(req, res, next) {
    try {
      const data = await candidateService.getRecommendedJobs(req.user.id, req.query);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // SAVED JOBS
  // ==========================================
  async saveJob(req, res, next) {
    try {
      const data = await candidateService.saveJob(req.user.id, req.params.jobId);
      res.status(201).json({ success: true, data, message: 'Job saved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getSavedJobs(req, res, next) {
    try {
      const data = await candidateService.getSavedJobs(req.user.id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async unsaveJob(req, res, next) {
    try {
      const data = await candidateService.unsaveJob(req.user.id, req.params.jobId);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // APPLICATIONS
  // ==========================================
  async getApplications(req, res, next) {
    try {
      const data = await candidateService.getApplications(req.user.id, req.query);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getApplicationDetails(req, res, next) {
    try {
      const data = await candidateService.getApplicationDetails(req.user.id, req.params.applicationId);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async respondToOffer(req, res, next) {
    try {
      const { decision } = req.body;
      const data = await candidateService.respondToOffer(
        req.user.id,
        req.params.applicationId,
        decision
      );
      res.status(200).json({
        success: true,
        data,
        message: `Offer ${decision === 'ACCEPT' ? 'accepted' : 'declined'} successfully`,
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // INTERVIEWS (READ-ONLY)
  // ==========================================
  async getInterviews(req, res, next) {
    try {
      const data = await candidateService.getInterviews(req.user.id, req.query);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CandidateController();
