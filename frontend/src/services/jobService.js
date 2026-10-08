import { mockJobs } from '../mocks/mockJobs';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getSavedJobsIds = () => JSON.parse(localStorage.getItem('savedJobs') || '[]');

const getStoredJobs = () => {
  const stored = localStorage.getItem('jobs');
  if (!stored) {
    localStorage.setItem('jobs', JSON.stringify(mockJobs));
    return mockJobs;
  }
  return JSON.parse(stored);
};

export const jobService = {
  getJobs: async (filters = {}) => {
    await delay(300);
    const allJobs = getStoredJobs();
    
    // For Candidate searches, they might only see PUBLISHED unless specified otherwise
    let jobs = [...allJobs];
    if (filters.status) {
        jobs = jobs.filter(j => j.status === filters.status);
    }
    
    if (filters.keyword) {
      const kw = filters.keyword.toLowerCase();
      jobs = jobs.filter(j => 
        (j.title && j.title.toLowerCase().includes(kw)) || 
        (j.company && j.company.toLowerCase().includes(kw))
      );
    }
    
    if (filters.location) {
      jobs = jobs.filter(j => j.location === filters.location);
    }

    if (filters.type) {
      jobs = jobs.filter(j => j.type === filters.type);
    }

    if (filters.experienceLevel) {
      jobs = jobs.filter(j => j.experienceLevel === filters.experienceLevel);
    }

    if (filters.minSalary) {
      jobs = jobs.filter(j => j.salary && j.salary.max >= Number(filters.minSalary));
    }

    if (filters.skills && filters.skills.length > 0) {
      jobs = jobs.filter(j => filters.skills.some(skill => j.skills && j.skills.includes(skill)));
    }

    if (filters.datePosted) {
      const now = new Date();
      let threshold;
      switch (filters.datePosted) {
        case 'Past 24 hours': threshold = new Date(now.getTime() - 24*60*60*1000); break;
        case 'Past 3 days': threshold = new Date(now.getTime() - 3*24*60*60*1000); break;
        case 'Past 7 days': threshold = new Date(now.getTime() - 7*24*60*60*1000); break;
        case 'Past 30 days': threshold = new Date(now.getTime() - 30*24*60*60*1000); break;
        default: threshold = null;
      }
      if (threshold) {
        jobs = jobs.filter(j => new Date(j.postedAt) >= threshold);
      }
    }

    return jobs;
  },
  
  getJobById: async (id) => {
    await delay(300);
    const job = getStoredJobs().find(j => j.id === id);
    if (!job) throw new Error('Job not found');
    return job;
  },

  getSavedJobs: async () => {
    await delay(300);
    const savedIds = getSavedJobsIds();
    return getStoredJobs().filter(j => savedIds.includes(j.id));
  },

  saveJob: async (jobId) => {
    await delay(200);
    const savedIds = getSavedJobsIds();
    if (!savedIds.includes(jobId)) {
      savedIds.push(jobId);
      localStorage.setItem('savedJobs', JSON.stringify(savedIds));
    }
  },

  unsaveJob: async (jobId) => {
    await delay(200);
    let savedIds = getSavedJobsIds();
    savedIds = savedIds.filter(id => id !== jobId);
    localStorage.setItem('savedJobs', JSON.stringify(savedIds));
  },

  isJobSaved: (jobId) => {
    return getSavedJobsIds().includes(jobId);
  },

  createJob: async (newJob) => {
    await delay(300);
    const jobs = getStoredJobs();
    jobs.push(newJob);
    localStorage.setItem('jobs', JSON.stringify(jobs));
  },

  updateJob: async (id, updates) => {
    await delay(300);
    const jobs = getStoredJobs();
    const idx = jobs.findIndex(j => j.id === id);
    if (idx !== -1) {
      jobs[idx] = { ...jobs[idx], ...updates, updatedAt: new Date().toISOString() };
      localStorage.setItem('jobs', JSON.stringify(jobs));
    } else {
      throw new Error('Job not found');
    }
  }
};
