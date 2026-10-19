import { apiClient } from './api-client';

/**
 * Candidate Service
 * Aligned with final backend endpoints under /api/candidate/*
 */
export const candidateService = {
  /**
   * GET /api/candidate/dashboard
   */
  getDashboard: async () => {
    try {
      const res = await apiClient.request('/candidate/dashboard', { method: 'GET' });
      const data = res.data || {};
      return {
        totalApplications: data.totalApplications ?? 0,
        activeApplications: data.activeApplications ?? 0,
        totalSavedJobs: data.totalSavedJobs ?? 0,
        upcomingInterviews: data.upcomingInterviews ?? 0,
        applicationStatusCounts: data.applicationStatusCounts || {},
        recentApplications: (Array.isArray(data.recentApplications) ? data.recentApplications : []).map(app => ({
          ...app,
          id: app._id || app.id,
          job: app.jobId || app.job || {},
          company: app.jobId?.company?.name || (typeof app.jobId?.company === 'string' ? app.jobId?.company : ''),
        })),
        upcomingInterviewList: (Array.isArray(data.upcomingInterviewList) ? data.upcomingInterviewList : []).map(i => ({
          ...i,
          id: i._id || i.id,
          job: i.jobId || i.job || {},
          company: i.jobId?.company?.name || (typeof i.jobId?.company === 'string' ? i.jobId?.company : ''),
          recruiter: i.recruiterId || i.recruiter || {},
        })),
        ...data,
      };
    } catch (error) {
      console.error('Error fetching candidate dashboard:', error);
      throw error;
    }
  },

  /**
   * GET /api/candidate/profile
   */
  getProfile: async () => {
    try {
      const res = await apiClient.request('/candidate/profile', { method: 'GET' });
      const data = res.data || {};
      return {
        ...data,
        id: data._id || data.id,
        firstName: data.firstName || data.user?.firstName || '',
        lastName: data.lastName || data.user?.lastName || '',
        email: data.email || data.user?.email || '',
        avatarUrl: data.avatarUrl || data.user?.avatarUrl || null,
        headline: data.headline || '',
        phone: data.phone || '',
        location: data.location || '',
        summary: data.summary || '',
        skills: Array.isArray(data.skills) ? data.skills : [],
        educations: Array.isArray(data.educations) ? data.educations : [],
        workExperiences: Array.isArray(data.workExperiences) ? data.workExperiences : [],
        certifications: Array.isArray(data.certifications) ? data.certifications : [],
        linkedIn: data.linkedIn || '',
        github: data.github || '',
        portfolio: data.portfolio || '',
      };
    } catch (error) {
      console.error('Error fetching candidate profile:', error);
      throw error;
    }
  },

  /**
   * PUT /api/candidate/profile
   * Sanitizes payload to only send valid profile & identity fields
   */
  updateProfile: async (payload = {}) => {
    try {
      const sanitized = {};
      const allowedKeys = [
        'firstName',
        'lastName',
        'avatarUrl',
        'headline',
        'phone',
        'location',
        'summary',
        'skills',
        'educations',
        'workExperiences',
        'certifications',
        'linkedIn',
        'github',
        'portfolio',
      ];

      for (const key of allowedKeys) {
        if (payload[key] !== undefined) {
          sanitized[key] = payload[key];
        }
      }

      const res = await apiClient.request('/candidate/profile', {
        method: 'PUT',
        body: JSON.stringify(sanitized),
      });
      return res.data;
    } catch (error) {
      console.error('Error updating candidate profile:', error);
      throw error;
    }
  },

  /**
   * GET /api/candidate/cvs
   */
  getCVs: async () => {
    try {
      const res = await apiClient.request('/candidate/cvs', { method: 'GET' });
      const raw = Array.isArray(res.data) ? res.data : [];
      return raw.map(cv => ({
        ...cv,
        id: cv._id || cv.id,
        fileName: cv.fileName || cv.filename || 'Resume.pdf',
        fileUrl: cv.fileUrl || '',
        fileSize: cv.fileSize || cv.size || 0,
        fileType: cv.fileType || cv.type || 'application/pdf',
        isPrimary: Boolean(cv.isPrimary),
        uploadedAt: cv.uploadedAt || cv.createdAt || new Date().toISOString(),
      }));
    } catch (error) {
      console.error('Error fetching CVs:', error);
      return [];
    }
  },

  /**
   * POST /api/candidate/cvs
   * Supports File object, FormData, or JSON payload
   */
  uploadCV: async (fileOrPayload) => {
    try {
      let body;
      const headers = {};

      if (fileOrPayload instanceof FormData) {
        body = fileOrPayload;
      } else if (fileOrPayload instanceof File || (fileOrPayload && fileOrPayload.name && typeof fileOrPayload.slice === 'function')) {
        const fd = new FormData();
        fd.append('file', fileOrPayload);
        body = fd;
      } else if (typeof fileOrPayload === 'object' && fileOrPayload !== null) {
        body = JSON.stringify(fileOrPayload);
        headers['Content-Type'] = 'application/json';
      }

      const res = await apiClient.request('/candidate/cvs', {
        method: 'POST',
        headers,
        body,
      });
      const cv = res.data || {};
      return {
        ...cv,
        id: cv._id || cv.id,
        fileName: cv.fileName || cv.filename || 'Resume.pdf',
        fileUrl: cv.fileUrl || '',
        fileSize: cv.fileSize || cv.size || 0,
        fileType: cv.fileType || cv.type || 'application/pdf',
        isPrimary: Boolean(cv.isPrimary),
        uploadedAt: cv.uploadedAt || cv.createdAt || new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error uploading CV:', error);
      throw error;
    }
  },

  /**
   * PATCH /api/candidate/cvs/:cvId/primary
   */
  setPrimaryCV: async (cvId) => {
    try {
      const res = await apiClient.request(`/candidate/cvs/${cvId}/primary`, {
        method: 'PATCH',
      });
      return res.data;
    } catch (error) {
      console.error('Error setting primary CV:', error);
      throw error;
    }
  },

  /**
   * DELETE /api/candidate/cvs/:cvId
   */
  deleteCV: async (cvId) => {
    try {
      const res = await apiClient.request(`/candidate/cvs/${cvId}`, {
        method: 'DELETE',
      });
      return res.data;
    } catch (error) {
      console.error('Error deleting CV:', error);
      throw error;
    }
  },

  /**
   * GET /api/candidate/recommended-jobs
   */
  getRecommendedJobs: async (limit = 10) => {
    try {
      const res = await apiClient.request(`/candidate/recommended-jobs?limit=${limit}`, {
        method: 'GET',
      });
      const list = Array.isArray(res.data) ? res.data : [];
      return list.map(job => ({
        ...job,
        id: job._id || job.id,
        company: job.company?.name || (typeof job.company === 'string' ? job.company : ''),
        companyInfo: job.company,
        matchPercentage: job.matchPercentage ?? 85,
      }));
    } catch (error) {
      console.error('Error fetching recommended jobs:', error);
      return [];
    }
  },

  /**
   * GET /api/candidate/saved-jobs
   */
  getSavedJobs: async () => {
    try {
      const res = await apiClient.request('/candidate/saved-jobs', {
        method: 'GET',
      });
      const list = Array.isArray(res.data) ? res.data : [];
      return list.map(item => {
        const job = item.jobId || item.job || {};
        return {
          ...item,
          id: job._id || job.id || item._id || item.id,
          savedJobId: item._id || item.id,
          savedAt: item.savedAt || item.createdAt,
          job,
          title: job.title || '',
          location: job.location || 'Remote',
          type: job.employmentType || job.type || 'FULL_TIME',
          employmentType: job.employmentType || job.type || 'FULL_TIME',
          workplaceType: job.workplaceType || 'REMOTE',
          experienceLevel: job.experienceLevel || 'MID_LEVEL',
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          currency: job.currency || 'USD',
          company: job.company?.name || (typeof job.company === 'string' ? job.company : ''),
          companyInfo: job.company,
        };
      });
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
      return [];
    }
  },

  /**
   * POST /api/candidate/saved-jobs/:jobId
   */
  saveJob: async (jobId) => {
    try {
      const res = await apiClient.request(`/candidate/saved-jobs/${jobId}`, {
        method: 'POST',
      });
      return res.data;
    } catch (error) {
      console.error('Error saving job:', error);
      throw error;
    }
  },

  /**
   * DELETE /api/candidate/saved-jobs/:jobId
   */
  removeSavedJob: async (jobId) => {
    try {
      const res = await apiClient.request(`/candidate/saved-jobs/${jobId}`, {
        method: 'DELETE',
      });
      return res.data;
    } catch (error) {
      console.error('Error removing saved job:', error);
      throw error;
    }
  },

  /**
   * GET /api/candidate/applications
   */
  getApplications: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.status && filters.status !== 'ALL' && filters.status !== 'All') {
        params.append('status', filters.status);
      }
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiClient.request(`/candidate/applications${qs}`, {
        method: 'GET',
      });
      const list = Array.isArray(res.data) ? res.data : [];
      return list.map(app => {
        const job = app.jobId || app.job || {};
        return {
          ...app,
          id: app._id || app.id,
          job,
          jobId: job._id || job.id || app.jobId,
          title: job.title || 'Untitled Role',
          company: job.company?.name || (typeof job.company === 'string' ? job.company : ''),
          companyInfo: job.company,
          location: job.location || 'Remote',
          appliedAt: app.appliedAt || app.createdAt,
          status: app.status || 'SUBMITTED',
        };
      });
    } catch (error) {
      console.error('Error fetching candidate applications:', error);
      return [];
    }
  },

  /**
   * GET /api/candidate/applications/:applicationId
   */
  getApplicationById: async (applicationId) => {
    try {
      const res = await apiClient.request(`/candidate/applications/${applicationId}`, {
        method: 'GET',
      });
      const payload = res.data || {};
      const app = payload.application || payload;
      const job = app.jobId || app.job || {};
      const company = payload.company || job.company;
      const statusHistory = Array.isArray(payload.statusHistory) ? payload.statusHistory : [];

      return {
        ...app,
        id: app._id || app.id,
        job,
        jobId: job._id || job.id || app.jobId,
        company: company?.name || (typeof company === 'string' ? company : ''),
        companyInfo: company,
        statusHistory,
        history: statusHistory.map(h => ({
          status: h.status,
          description: h.note || `Status updated to ${h.status}`,
          timestamp: h.changedAt || h.createdAt,
          changedBy: h.changedBy,
        })),
        submittedCvName: app.submittedCvName || app.cvId?.fileName || 'Submitted_CV.pdf',
        submittedCvUrl: app.submittedCvUrl || app.cvId?.fileUrl || '',
        cvUrl: app.submittedCvUrl || app.cvId?.fileUrl || '',
        coverLetter: app.coverLetter || '',
        status: app.status || 'SUBMITTED',
        appliedAt: app.appliedAt || app.createdAt,
      };
    } catch (error) {
      console.error('Error fetching application details:', error);
      throw error;
    }
  },

  /**
   * PATCH /api/candidate/applications/:applicationId/offer-response
   * decision: 'ACCEPT' | 'DECLINE'
   */
  respondToOffer: async (applicationId, decision) => {
    try {
      const res = await apiClient.request(`/candidate/applications/${applicationId}/offer-response`, {
        method: 'PATCH',
        body: JSON.stringify({ decision }),
      });
      return res.data;
    } catch (error) {
      console.error('Error responding to offer:', error);
      throw error;
    }
  },

  /**
   * GET /api/candidate/interviews
   */
  getInterviews: async () => {
    try {
      const res = await apiClient.request('/candidate/interviews', {
        method: 'GET',
      });
      const list = Array.isArray(res.data) ? res.data : [];
      return list.map(interview => {
        const job = interview.jobId || interview.job || {};
        const recruiter = interview.recruiterId || interview.recruiter || {};
        return {
          ...interview,
          id: interview._id || interview.id,
          job,
          jobId: job._id || job.id || interview.jobId,
          recruiter,
          company: job.company?.name || (typeof job.company === 'string' ? job.company : ''),
          companyInfo: job.company,
          date: interview.scheduledAt,
          scheduledAt: interview.scheduledAt,
          type: interview.type || 'ONLINE',
          status: interview.status || 'SCHEDULED',
          meetingLink: interview.meetingLink || '',
          location: interview.location || (interview.type === 'ONLINE' ? 'Online Video Call' : 'On-site Office'),
          durationMinutes: interview.durationMinutes || 45,
        };
      });
    } catch (error) {
      console.error('Error fetching candidate interviews:', error);
      return [];
    }
  },

  /**
   * Profile strength calculator (0 - 100%)
   */
  calculateCompletion: (profile) => {
    if (!profile) return 0;
    let score = 0;
    if (profile.firstName && profile.lastName) score += 20;
    if (profile.headline || profile.summary) score += 20;
    if (Array.isArray(profile.educations) && profile.educations.length > 0) score += 15;
    if (Array.isArray(profile.workExperiences) && profile.workExperiences.length > 0) score += 15;
    if (Array.isArray(profile.skills) && profile.skills.length > 0) score += 15;
    if (profile.phone || profile.location) score += 15;
    return Math.min(100, score);
  },
};
