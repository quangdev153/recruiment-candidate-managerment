import { v4 as uuidv4 } from 'uuid';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getInterviews = () => {
  const data = localStorage.getItem('interviews');
  if (data) return JSON.parse(data);
  // Seed some mock interviews if none exist
  const seed = [
    {
      id: 'int1',
      applicationId: 'app1',
      candidateId: '1', // Matches Candidate id in mockUsers
      jobId: '1',
      recruiterId: '2', // Matches Recruiter id
      date: new Date(Date.now() + 86400000 * 2).toISOString(), // 2 days later
      type: 'ONLINE',
      location: 'Zoom Link: https://zoom.us/j/123456789',
      status: 'SCHEDULED'
    }
  ];
  localStorage.setItem('interviews', JSON.stringify(seed));
  return seed;
};

const saveInterviews = (ints) => {
  localStorage.setItem('interviews', JSON.stringify(ints));
};

export const interviewService = {
  getAllInterviews: async () => {
    await delay(300);
    return getInterviews();
  },

  getInterviewsByCandidate: async (candidateId) => {
    await delay(300);
    return getInterviews().filter(i => i.candidateId === candidateId);
  },

  getInterviewsByRecruiter: async (recruiterId) => {
    await delay(300);
    return getInterviews().filter(i => i.recruiterId === recruiterId);
  },

  getInterviewsByApplication: async (applicationId) => {
    await delay(300);
    return getInterviews().filter(i => i.applicationId === applicationId);
  },

  getMyInterviews: async (candidateId) => {
    // Alias for getInterviewsByCandidate to avoid breaking existing usages
    await delay(300);
    return getInterviews().filter(i => i.candidateId === candidateId);
  },

  getInterviewDetails: async (interviewId) => {
    await delay(300);
    const i = getInterviews().find(i => i.id === interviewId);
    if (!i) throw new Error('Interview not found');
    return i;
  },

  createInterview: async (interview) => {
    await delay(400);
    const ints = getInterviews();
    const newInterview = {
      ...interview,
      id: uuidv4(),
      status: interview.status || 'SCHEDULED'
    };
    ints.push(newInterview);
    saveInterviews(ints);
    return newInterview;
  },

  updateInterview: async (id, updates) => {
    await delay(400);
    const ints = getInterviews();
    const idx = ints.findIndex(i => i.id === id);
    if (idx !== -1) {
      ints[idx] = { ...ints[idx], ...updates };
      saveInterviews(ints);
      return ints[idx];
    }
    throw new Error('Interview not found');
  },

  updateInterviewStatus: async (id, status) => {
    await delay(300);
    const ints = getInterviews();
    const idx = ints.findIndex(i => i.id === id);
    if (idx !== -1) {
      ints[idx].status = status;
      saveInterviews(ints);
      return ints[idx];
    }
    throw new Error('Interview not found');
  },

  cancelInterview: async (interviewId, reason) => {
    await delay(400);
    const ints = getInterviews();
    const idx = ints.findIndex(i => i.id === interviewId);
    if (idx !== -1) {
      ints[idx].status = 'CANCELLED';
      ints[idx].cancelReason = reason;
      saveInterviews(ints);
    } else {
      throw new Error('Interview not found');
    }
  },

  rescheduleInterview: async (interviewId, newDate) => {
    await delay(400);
    const ints = getInterviews();
    const idx = ints.findIndex(i => i.id === interviewId);
    if (idx !== -1) {
      ints[idx].date = newDate;
      saveInterviews(ints);
    } else {
      throw new Error('Interview not found');
    }
  }
};
