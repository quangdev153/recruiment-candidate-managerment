import { applicationService } from './applicationService';
import { jobService } from './jobService';
import { notificationService } from './notificationService';
import { candidateService } from './candidateService';
import { mockUsers } from '../mocks/mockUsers';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const VALID_TRANSITIONS = {
  'SUBMITTED': ['UNDER_REVIEW'],
  'UNDER_REVIEW': ['SHORTLISTED', 'REJECTED'],
  'SHORTLISTED': ['INTERVIEW', 'REJECTED'],
  'INTERVIEW': ['OFFER', 'REJECTED'],
  'OFFER': ['HIRED', 'REJECTED'],
  'HIRED': [],
  'REJECTED': [],
  'WITHDRAWN': []
};

export const recruiterService = {
  getDashboardStats: async () => {
    await delay(300);
    const jobs = await jobService.getJobs();
    const apps = applicationService.getAllApps();
    
    const activeJobs = jobs.filter(j => j.status === 'PUBLISHED').length;
    const totalApps = apps.length;
    const newApps = apps.filter(a => a.status === 'SUBMITTED').length;
    const shortlisted = apps.filter(a => a.status === 'SHORTLISTED').length;
    const hired = apps.filter(a => a.status === 'HIRED').length;
    
    return { activeJobs, totalApps, newApps, shortlisted, hired };
  },

  getCandidateById: async (candidateId) => {
    await delay(300);
    const profile = await candidateService.getProfile(candidateId);
    if (!profile) return null;
    
    const user = mockUsers.find(u => u.id === candidateId);
    
    return {
      id: candidateId,
      ...profile,
      email: user ? user.email : null
    };
  },

  getAllApplications: async () => {
    await delay(300);
    const apps = applicationService.getAllApps();
    
    return Promise.all(apps.map(async (app) => {
      let job = { title: 'Unknown' };
      let candidate = { firstName: 'Unknown', lastName: '' };
      try { job = await jobService.getJobById(app.jobId); } catch (e) {}
      try { 
        const fetchedCandidate = await recruiterService.getCandidateById(app.candidateId); 
        if (fetchedCandidate) candidate = fetchedCandidate;
      } catch (e) {}
      return { ...app, job, candidate };
    }));
  },

  getAvailableTransitions: (currentStatus) => {
    return VALID_TRANSITIONS[currentStatus] || [];
  },

  updateApplicationStatus: async (applicationId, newStatus, reason = '') => {
    await delay(300);
    // Fetch directly from applicationService to avoid local state staleness
    const apps = await applicationService.getAllApps();
    const app = apps.find(a => a.id === applicationId);
    
    if (app) {
      const validNext = VALID_TRANSITIONS[app.status];
      
      if (!validNext.includes(newStatus)) {
        throw new Error(`Invalid transition from ${app.status} to ${newStatus}`);
      }

      const newHistoryEvent = {
        status: newStatus,
        timestamp: new Date().toISOString(),
        description: reason || `Status updated to ${newStatus.replace('_', ' ')} by Recruiter`
      };
      
      await applicationService.updateApplication(applicationId, {
        status: newStatus,
        updatedAt: new Date().toISOString(),
        history: [...(app.history || []), newHistoryEvent]
      });

      let jobTitle = 'a job';
      try {
        const job = await jobService.getJobById(app.jobId);
        jobTitle = job.title;
      } catch (e) {}
      
      await notificationService.createNotification(
        app.candidateId,
        'APPLICATION_STATUS_UPDATED',
        'Application Update',
        `Your application for ${jobTitle} is now ${newStatus.replace('_', ' ')}.`,
        { relatedEntityId: app.id }
      );
    }
  }
};
