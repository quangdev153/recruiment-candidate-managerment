import { mockApplications } from '../mocks/mockApplications';
import { v4 as uuidv4 } from 'uuid';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getApps = () => {
  const localApps = localStorage.getItem('applications');
  if (!localApps) {
    saveApps(mockApplications);
    return mockApplications;
  }
  
  const parsed = JSON.parse(localApps);
  const existingIds = new Set(parsed.map(a => a.id));
  const missing = mockApplications.filter(m => !existingIds.has(m.id));
  
  if (missing.length > 0) {
    const combined = [...parsed, ...missing];
    saveApps(combined);
    return combined;
  }
  
  return parsed;
};

const saveApps = (apps) => {
  localStorage.setItem('applications', JSON.stringify(apps));
};

export const applicationService = {
  getAllApps: () => getApps(),

  getMyApplications: async (candidateId) => {
    await delay(400);
    return getApps().filter(app => app.candidateId === candidateId);
  },
  
  applyForJob: async (candidateId, jobId, cvData) => {
    await delay(600);
    const apps = getApps();
    
    // Check duplicate
    if (apps.some(a => a.candidateId === candidateId && a.jobId === jobId)) {
      throw new Error('You have already applied for this job.');
    }

    const newApp = {
      id: uuidv4(),
      jobId,
      candidateId,
      status: 'SUBMITTED',
      appliedAt: new Date().toISOString(),
      cvUrl: cvData?.fileName || 'default.pdf',
      history: [
        { status: 'SUBMITTED', timestamp: new Date().toISOString(), description: 'Application submitted successfully.' }
      ]
    };

    apps.push(newApp);
    saveApps(apps);
    return newApp;
  },

  getApplicationDetails: async (appId) => {
    await delay(300);
    const app = getApps().find(a => a.id === appId);
    if (!app) throw new Error('Application not found');
    return app;
  },

  withdrawApplication: async (appId) => {
    await delay(400);
    const apps = getApps();
    const idx = apps.findIndex(a => a.id === appId);
    if (idx === -1) throw new Error('Application not found');

    const app = apps[idx];
    if (['HIRED', 'REJECTED', 'WITHDRAWN'].includes(app.status)) {
      throw new Error('Cannot withdraw application at this stage.');
    }

    app.status = 'WITHDRAWN';
    app.history = app.history || [];
    app.history.push({ status: 'WITHDRAWN', timestamp: new Date().toISOString(), description: 'Application withdrawn by candidate.' });
    
    saveApps(apps);
    return app;
  },

  updateApplication: async (appId, updates) => {
    await delay(200);
    const apps = getApps();
    const idx = apps.findIndex(a => a.id === appId);
    if (idx === -1) throw new Error('Application not found');

    apps[idx] = { ...apps[idx], ...updates };
    saveApps(apps);
    return apps[idx];
  }
};
