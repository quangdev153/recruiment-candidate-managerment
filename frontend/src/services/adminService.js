import { jobService } from './jobService';
import { applicationService } from './applicationService';
import { recruiterService } from './recruiterService';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const adminService = {
  getUsers: async () => {
    await delay(300);
    const usersStr = localStorage.getItem('mockUsers');
    // Using demo users if not set
    let users = usersStr ? JSON.parse(usersStr) : [
      { id: '1', email: 'candidate@example.com', role: 'CANDIDATE', status: 'ACTIVE', createdAt: new Date().toISOString() },
      { id: '2', email: 'recruiter@example.com', role: 'RECRUITER', status: 'ACTIVE', createdAt: new Date().toISOString() },
      { id: '3', email: 'admin@example.com', role: 'ADMIN', status: 'ACTIVE', createdAt: new Date().toISOString() }
    ];
    if (!usersStr) localStorage.setItem('mockUsers', JSON.stringify(users));
    return users;
  },

  updateUserStatus: async (userId, newStatus) => {
    await delay(300);
    const usersStr = localStorage.getItem('mockUsers');
    if (!usersStr) return;
    const users = JSON.parse(usersStr);
    const idx = users.findIndex(u => u.id === userId);
    if (idx !== -1) {
      // Prevent self-deactivation if admin
      if (users[idx].role === 'ADMIN' && newStatus === 'INACTIVE') {
        const adminsCount = users.filter(u => u.role === 'ADMIN' && u.status === 'ACTIVE').length;
        if (adminsCount <= 1) throw new Error("Cannot deactivate the last active Admin.");
      }
      users[idx].status = newStatus;
      localStorage.setItem('mockUsers', JSON.stringify(users));
    }
  },

  getDashboardStats: async () => {
    const users = await adminService.getUsers();
    const jobs = await jobService.getJobs();
    const apps = await recruiterService.getAllApplications();

    return {
      totalUsers: users.length,
      totalCandidates: users.filter(u => u.role === 'CANDIDATE').length,
      totalRecruiters: users.filter(u => u.role === 'RECRUITER').length,
      activeJobs: jobs.filter(j => j.status === 'PUBLISHED').length,
      totalApplications: apps.length,
      hired: apps.filter(a => a.status === 'HIRED').length,
      offers: apps.filter(a => a.status === 'OFFER').length,
    };
  },

  closeJob: async (jobId) => {
    await jobService.updateJob(jobId, { status: 'CLOSED' });
  }
};
