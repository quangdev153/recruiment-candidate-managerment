import { candidateService } from './candidateService';

/**
 * Interview Service adapter delegating to candidateService
 */
export const interviewService = {
  getAllInterviews: async () => {
    return candidateService.getInterviews();
  },

  getInterviewsByCandidate: async () => {
    return candidateService.getInterviews();
  },

  getInterviewsByRecruiter: async () => {
    return [];
  },

  getInterviewsByApplication: async (applicationId) => {
    const list = await candidateService.getInterviews();
    return list.filter(i => (i.applicationId === applicationId || i.applicationId?._id === applicationId));
  },

  getMyInterviews: async () => {
    return candidateService.getInterviews();
  },

  getInterviewDetails: async (interviewId) => {
    const list = await candidateService.getInterviews();
    return list.find(i => i.id === interviewId || i._id === interviewId) || null;
  },

  createInterview: async () => {
    throw new Error('Candidate cannot create interviews');
  },

  updateInterview: async () => {
    throw new Error('Candidate cannot update interviews');
  },

  updateInterviewStatus: async () => {
    throw new Error('Candidate cannot update interview status');
  },

  cancelInterview: async () => {
    throw new Error('Candidate cannot cancel interviews');
  },

  rescheduleInterview: async () => {
    throw new Error('Candidate cannot reschedule interviews');
  },
};
