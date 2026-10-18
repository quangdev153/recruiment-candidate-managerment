import { candidateService } from './candidateService';
import { jobService } from './jobService';

/**
 * Application Service adapter delegating to candidateService and jobService
 */
export const applicationService = {
  getAllApps: async () => {
    return candidateService.getApplications();
  },

  getMyApplications: async (page = 1, limit = 20, status = null) => {
    return candidateService.getApplications({ status });
  },

  applyForJob: async (jobIdOrCandidateId, jobIdOrCvId, cvIdOrCoverLetter, maybeCoverLetter) => {
    // Handle both signatures:
    // applyForJob(jobId, cvId, coverLetter)
    // applyForJob(candidateId, jobId, cvId, coverLetter)
    let finalJobId, finalCvId, finalCoverLetter;
    if (maybeCoverLetter !== undefined) {
      finalJobId = jobIdOrCvId;
      finalCvId = cvIdOrCoverLetter;
      finalCoverLetter = maybeCoverLetter;
    } else if (typeof cvIdOrCoverLetter === 'string' && cvIdOrCoverLetter.length > 50) {
      finalJobId = jobIdOrCandidateId;
      finalCvId = jobIdOrCvId;
      finalCoverLetter = cvIdOrCoverLetter;
    } else {
      finalJobId = jobIdOrCandidateId;
      finalCvId = jobIdOrCvId;
      finalCoverLetter = cvIdOrCoverLetter || '';
    }

    return jobService.applyToJob(finalJobId, {
      cvId: finalCvId,
      coverLetter: finalCoverLetter,
    });
  },

  getApplicationDetails: async (appId) => {
    return candidateService.getApplicationById(appId);
  },

  withdrawApplication: async (appId) => {
    // Candidate currently has no withdraw mutation per locked backend spec
    return { message: 'Withdraw is not supported' };
  },

  updateApplication: async () => {
    return { message: 'Not supported' };
  },
};
