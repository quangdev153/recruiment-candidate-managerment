import { apiClient } from './api-client';

/**
 * Admin Service
 * Aligned with finalized /api/admin/* endpoints
 */
export const adminService = {
  /**
   * GET /api/admin/dashboard
   */
  getDashboard: async () => {
    try {
      const res = await apiClient.request('/admin/dashboard', {
        method: 'GET',
      });
      const data = res?.data !== undefined ? res.data : res;
      return (
        data || {
          totalUsers: 0,
          totalCandidates: 0,
          totalRecruiters: 0,
          activeJobs: 0,
          totalApplications: 0,
          hiredCount: 0,
          recentUsers: [],
          recentJobs: [],
          userBreakdown: { candidates: 0, recruiters: 0, admins: 0 },
          applicationSummary: {},
        }
      );
    } catch (error) {
      console.error('Error fetching admin dashboard:', error);
      throw error;
    }
  },

  /**
   * GET /api/admin/users
   */
  getUsers: async (filters = {}) => {
    try {
      const query = new URLSearchParams();
      if (filters.page) query.append('page', filters.page);
      if (filters.limit) query.append('limit', filters.limit);
      if (filters.role && filters.role !== 'ALL') query.append('role', filters.role);
      if (filters.isActive !== undefined && filters.isActive !== 'ALL' && filters.isActive !== null && filters.isActive !== '') {
        query.append('isActive', filters.isActive);
      }
      if (filters.search && filters.search.trim()) query.append('search', filters.search.trim());

      const url = `/admin/users${query.toString() ? `?${query.toString()}` : ''}`;
      const res = await apiClient.request(url, { method: 'GET' });
      const data = res?.data !== undefined ? res.data : res;

      // Safely return array or paginated payload
      if (Array.isArray(data)) {
        return data;
      }
      if (data && Array.isArray(data.users)) {
        return data.users;
      }
      return [];
    } catch (error) {
      console.error('Error fetching admin users:', error);
      return [];
    }
  },

  /**
   * PATCH /api/admin/users/:userId/status
   */
  updateUserStatus: async (userId, isActive) => {
    try {
      const payload = { isActive: Boolean(isActive) };
      const res = await apiClient.request(`/admin/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      return res?.data !== undefined ? res.data : res;
    } catch (error) {
      console.error('Error updating user status:', error);
      throw error;
    }
  },

  /**
   * GET /api/admin/jobs
   */
  getJobs: async (filters = {}) => {
    try {
      const query = new URLSearchParams();
      if (filters.page) query.append('page', filters.page);
      if (filters.limit) query.append('limit', filters.limit);
      if (filters.status && filters.status !== 'ALL') query.append('status', filters.status);
      if (filters.search && filters.search.trim()) query.append('search', filters.search.trim());

      const url = `/admin/jobs${query.toString() ? `?${query.toString()}` : ''}`;
      const res = await apiClient.request(url, { method: 'GET' });
      const data = res?.data !== undefined ? res.data : res;

      if (Array.isArray(data)) {
        return data;
      }
      if (data && Array.isArray(data.jobs)) {
        return data.jobs;
      }
      return [];
    } catch (error) {
      console.error('Error fetching admin jobs:', error);
      return [];
    }
  },

  /**
   * PATCH /api/admin/jobs/:jobId/close
   */
  forceCloseJob: async (jobId) => {
    try {
      const res = await apiClient.request(`/admin/jobs/${jobId}/close`, {
        method: 'PATCH',
      });
      return res?.data !== undefined ? res.data : res;
    } catch (error) {
      console.error('Error closing job:', error);
      throw error;
    }
  },

  // ==========================================
  // BACKWARDS COMPATIBILITY ALIASES
  // ==========================================
  getDashboardStats: async () => {
    return adminService.getDashboard();
  },

  closeJob: async (jobId) => {
    return adminService.forceCloseJob(jobId);
  },

  getJobsList: async (page = 1, limit = 20, status = null) => {
    return adminService.getJobs({ page, limit, status });
  },
};
