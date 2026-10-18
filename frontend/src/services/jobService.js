import { apiClient } from './api-client';
import { candidateService } from './candidateService';

/**
 * Normalizes filter values from UI labels to backend uppercase enums
 */
function normalizeEmploymentType(val) {
  if (!val) return '';
  const s = String(val).toUpperCase().replace(/[\s-]+/g, '_');
  if (s.includes('FULL')) return 'FULL_TIME';
  if (s.includes('PART')) return 'PART_TIME';
  if (s.includes('CONTRACT')) return 'CONTRACT';
  if (s.includes('INTERN')) return 'INTERNSHIP';
  return s;
}

function normalizeWorkplaceType(val) {
  if (!val) return '';
  const s = String(val).toUpperCase().replace(/[\s-]+/g, '_');
  if (s.includes('REMOTE')) return 'REMOTE';
  if (s.includes('SITE') || s.includes('OFFICE')) return 'ONSITE';
  if (s.includes('HYBRID')) return 'HYBRID';
  return s;
}

function normalizeExperienceLevel(val) {
  if (!val) return '';
  const s = String(val).toUpperCase().replace(/[\s-]+/g, '_');
  if (s.includes('ENTRY') || s.includes('JUNIOR')) return 'ENTRY_LEVEL';
  if (s.includes('MID')) return 'MID_LEVEL';
  if (s.includes('SENIOR')) return 'SENIOR';
  if (s.includes('LEAD')) return 'LEAD';
  return s;
}

/**
 * Public Job Service
 * Aligned with final backend endpoints under /api/jobs/*
 */
export const jobService = {
  /**
   * GET /api/jobs
   */
  getJobs: async (filters = {}) => {
    try {
      const params = new URLSearchParams();

      const searchVal = filters.search || filters.keyword || filters.query;
      if (searchVal && searchVal.trim()) {
        params.append('search', searchVal.trim());
      }

      if (filters.location && filters.location.trim()) {
        params.append('location', filters.location.trim());
      }

      if (filters.department && filters.department.trim()) {
        params.append('department', filters.department.trim());
      }

      const empType = normalizeEmploymentType(filters.employmentType || filters.type);
      if (empType) {
        params.append('employmentType', empType);
      }

      const wpType = normalizeWorkplaceType(filters.workplaceType);
      if (wpType) {
        params.append('workplaceType', wpType);
      }

      const expLevel = normalizeExperienceLevel(filters.experienceLevel);
      if (expLevel) {
        params.append('experienceLevel', expLevel);
      }

      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);

      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiClient.request(`/jobs${qs}`, { method: 'GET' });

      const rawJobs = Array.isArray(res.data?.jobs)
        ? res.data.jobs
        : (Array.isArray(res.data) ? res.data : []);

      const normalizedJobs = rawJobs.map((job) => ({
        ...job,
        id: job._id || job.id,
        type: job.employmentType || 'FULL_TIME',
        company: job.company?.name || (typeof job.company === 'string' ? job.company : 'Unknown Company'),
        companyInfo: job.company,
        postedAt: job.createdAt,
      }));

      // Attach pagination metadata onto array for components that inspect it
      normalizedJobs.total = res.data?.total || normalizedJobs.length;
      normalizedJobs.page = res.data?.page || 1;
      normalizedJobs.limit = res.data?.limit || 20;
      normalizedJobs.totalPages = res.data?.totalPages || 1;

      return normalizedJobs;
    } catch (error) {
      console.error('Error fetching jobs:', error);
      const empty = [];
      empty.total = 0;
      empty.page = 1;
      empty.limit = 20;
      empty.totalPages = 1;
      return empty;
    }
  },

  /**
   * GET /api/jobs/:jobId
   */
  getJobById: async (jobId) => {
    try {
      const res = await apiClient.request(`/jobs/${jobId}`, { method: 'GET' });
      const job = res.data || {};
      return {
        ...job,
        id: job._id || job.id,
        type: job.employmentType || 'FULL_TIME',
        company: job.company?.name || (typeof job.company === 'string' ? job.company : 'Unknown Company'),
        companyInfo: job.company,
        postedAt: job.createdAt,
      };
    } catch (error) {
      console.error('Error fetching job details:', error);
      throw error;
    }
  },

  /**
   * POST /api/jobs/:jobId/applications
   * Submits candidate application with { cvId, coverLetter }
   */
  applyToJob: async (jobId, { cvId, coverLetter = '' }) => {
    try {
      const res = await apiClient.request(`/jobs/${jobId}/applications`, {
        method: 'POST',
        body: JSON.stringify({
          cvId,
          coverLetter: coverLetter || '',
        }),
      });
      return res.data;
    } catch (error) {
      console.error('Error applying to job:', error);
      throw error;
    }
  },

  // Saved Jobs delegation to candidateService
  getSavedJobs: async () => {
    return candidateService.getSavedJobs();
  },

  saveJob: async (jobId) => {
    return candidateService.saveJob(jobId);
  },

  unsaveJob: async (jobId) => {
    return candidateService.removeSavedJob(jobId);
  },

  isJobSaved: async (jobId) => {
    try {
      const savedJobs = await candidateService.getSavedJobs();
      return savedJobs.some((s) => (s.id === jobId || s.jobId?._id === jobId || s.jobId === jobId));
    } catch (e) {
      return false;
    }
  },
};
