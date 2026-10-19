import { apiClient } from './api-client';

const VALID_TRANSITIONS = {
  SUBMITTED: ['UNDER_REVIEW', 'SHORTLISTED', 'REJECTED'],
  UNDER_REVIEW: ['SHORTLISTED', 'REJECTED'],
  SHORTLISTED: ['REJECTED'],
  INTERVIEW: ['OFFER', 'REJECTED'],
  OFFER: [],
  HIRED: [],
  REJECTED: [],
  WITHDRAWN: []
};

// Employment type formatter helper
const formatEmploymentType = (type) => {
  if (!type) return 'Full-time';
  switch (type) {
    case 'FULL_TIME': return 'Full-time';
    case 'PART_TIME': return 'Part-time';
    case 'CONTRACT': return 'Contract';
    case 'INTERNSHIP': return 'Internship';
    case 'FREELANCE': return 'Freelance';
    default: return type;
  }
};

// Helper: Normalize Job item
const normalizeJob = (job) => {
  if (!job) return {};
  const id = job._id?.toString() || job.id;
  const applicantCount = job.applicationCount !== undefined ? job.applicationCount : (job.applicantCount || 0);
  return {
    ...job,
    id,
    _id: id,
    applicantCount,
    applicationCount: applicantCount,
    type: formatEmploymentType(job.employmentType),
    salary: {
      min: job.salaryMin !== undefined ? job.salaryMin : job.salary?.min,
      max: job.salaryMax !== undefined ? job.salaryMax : job.salary?.max,
      currency: job.currency || job.salary?.currency || 'USD'
    }
  };
};

// Helper: Normalize Application item
const normalizeApplication = (app) => {
  if (!app) return {};
  const id = app._id?.toString() || app.id;
  const candidate = app.candidateId && typeof app.candidateId === 'object' ? app.candidateId : (app.candidate || {});
  const candidateId = candidate._id?.toString() || candidate.id || (typeof app.candidateId === 'string' ? app.candidateId : id);
  const job = app.jobId && typeof app.jobId === 'object' ? app.jobId : (app.job || {});
  const jobId = job._id?.toString() || job.id || (typeof app.jobId === 'string' ? app.jobId : '');
  const cv = app.cvId && typeof app.cvId === 'object' ? app.cvId : (app.cv || null);
  const cvId = cv?._id?.toString() || cv?.id || (typeof app.cvId === 'string' ? app.cvId : null);

  return {
    ...app,
    id,
    _id: id,
    candidateId,
    candidate: {
      ...candidate,
      id: candidateId,
      _id: candidateId
    },
    jobId,
    job: {
      ...job,
      id: jobId,
      _id: jobId
    },
    cvId,
    cv: cv || (cvId ? { id: cvId } : null),
    appliedAt: app.appliedAt || app.createdAt
  };
};

// Helper: Normalize Interview item
const normalizeInterview = (i) => {
  if (!i) return {};
  const id = i._id?.toString() || i.id;
  const candidate = i.candidateId && typeof i.candidateId === 'object' ? i.candidateId : (i.candidate || {});
  const candidateId = candidate._id?.toString() || candidate.id || i.candidateId;
  const job = i.jobId && typeof i.jobId === 'object' ? i.jobId : (i.job || {});
  const jobId = job._id?.toString() || job.id || i.jobId;
  const app = i.applicationId && typeof i.applicationId === 'object' ? i.applicationId : (i.application || {});
  const applicationId = app._id?.toString() || app.id || i.applicationId;

  return {
    ...i,
    id,
    _id: id,
    candidateId,
    candidate: {
      ...candidate,
      id: candidateId,
      _id: candidateId
    },
    jobId,
    job: {
      ...job,
      id: jobId,
      _id: jobId
    },
    applicationId,
    application: {
      ...app,
      id: applicationId,
      _id: applicationId
    },
    date: i.scheduledAt || i.date,
    scheduledAt: i.scheduledAt || i.date
  };
};

export const recruiterService = {
  // Transitions
  getAvailableTransitions: (currentStatus) => {
    return VALID_TRANSITIONS[currentStatus] || [];
  },

  // 1. Dashboard
  getDashboard: async () => {
    try {
      const res = await apiClient.request('/recruiter/dashboard', { method: 'GET' });
      const raw = res.data || {};
      return {
        activeJobs: raw.activeJobs || 0,
        totalJobs: raw.totalJobs || 0,
        totalApplications: raw.totalApplications || 0,
        upcomingInterviews: raw.upcomingInterviews || 0,
        hiredCount: raw.hiredCount || 0,
        pipelineSummary: raw.pipelineSummary || {
          SUBMITTED: 0,
          UNDER_REVIEW: 0,
          SHORTLISTED: 0,
          INTERVIEW: 0,
          OFFER: 0,
          HIRED: 0,
          REJECTED: 0,
          WITHDRAWN: 0
        },
        recentApplications: Array.isArray(raw.recentApplications)
          ? raw.recentApplications.map(normalizeApplication)
          : [],
        upcomingInterviewList: Array.isArray(raw.upcomingInterviewList)
          ? raw.upcomingInterviewList.map(normalizeInterview)
          : []
      };
    } catch (error) {
      console.error('Error fetching recruiter dashboard:', error);
      throw error;
    }
  },

  getDashboardStats: async () => {
    return recruiterService.getDashboard();
  },

  // 2. Profile
  getProfile: async () => {
    try {
      const res = await apiClient.request('/recruiter/profile', { method: 'GET' });
      return res.data || {};
    } catch (error) {
      console.error('Error fetching recruiter profile:', error);
      throw error;
    }
  },

  updateProfile: async (payload = {}) => {
    try {
      // Whitelist allowed fields only
      const cleanPayload = {};
      const allowedFields = [
        'firstName',
        'lastName',
        'avatarUrl',
        'position',
        'department',
        'phone',
        'companyName',
        'companyDescription',
        'companyLocation',
        'companyLogoUrl'
      ];
      allowedFields.forEach((field) => {
        if (payload[field] !== undefined) {
          cleanPayload[field] = payload[field];
        }
      });

      const res = await apiClient.request('/recruiter/profile', {
        method: 'PUT',
        body: JSON.stringify(cleanPayload)
      });
      return res.data || {};
    } catch (error) {
      console.error('Error updating recruiter profile:', error);
      throw error;
    }
  },

  // 3. Jobs
  getJobs: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      if (filters.employmentType) params.append('employmentType', filters.employmentType);
      if (filters.workplaceType) params.append('workplaceType', filters.workplaceType);
      if (filters.experienceLevel) params.append('experienceLevel', filters.experienceLevel);

      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiClient.request(`/recruiter/jobs${qs}`, { method: 'GET' });
      const rawJobs = res.data?.jobs || res.data || [];
      const normalized = Array.isArray(rawJobs) ? rawJobs.map(normalizeJob) : [];
      // Attach metadata for pagination if present
      normalized.total = res.data?.total || normalized.length;
      normalized.page = res.data?.page || 1;
      normalized.limit = res.data?.limit || normalized.length;
      return normalized;
    } catch (error) {
      console.error('Error fetching recruiter jobs:', error);
      throw error;
    }
  },

  getRecruiterJobs: async (filters = {}) => {
    return recruiterService.getJobs(filters);
  },

  createJob: async (payload) => {
    try {
      const cleanPayload = {
        title: payload.title,
        department: payload.department,
        description: payload.description,
        requirements: Array.isArray(payload.requirements)
          ? payload.requirements
          : (payload.requirements ? payload.requirements.split('\n').map((s) => s.trim()).filter(Boolean) : []),
        responsibilities: Array.isArray(payload.responsibilities)
          ? payload.responsibilities
          : (payload.responsibilities ? payload.responsibilities.split('\n').map((s) => s.trim()).filter(Boolean) : []),
        location: payload.location,
        employmentType: payload.employmentType,
        workplaceType: payload.workplaceType,
        experienceLevel: payload.experienceLevel,
        salaryMin: payload.salaryMin !== null && payload.salaryMin !== undefined && payload.salaryMin !== ''
          ? Number(payload.salaryMin)
          : null,
        salaryMax: payload.salaryMax !== null && payload.salaryMax !== undefined && payload.salaryMax !== ''
          ? Number(payload.salaryMax)
          : null,
        currency: payload.currency || 'USD',
        status: payload.status || 'PUBLISHED'
      };

      const res = await apiClient.request('/recruiter/jobs', {
        method: 'POST',
        body: JSON.stringify(cleanPayload)
      });
      return normalizeJob(res.data);
    } catch (error) {
      console.error('Error creating job:', error);
      throw error;
    }
  },

  getJobById: async (jobId) => {
    try {
      const res = await apiClient.request(`/recruiter/jobs/${jobId}`, { method: 'GET' });
      return normalizeJob(res.data);
    } catch (error) {
      console.error('Error fetching job detail:', error);
      throw error;
    }
  },

  updateJob: async (jobId, payload) => {
    try {
      const cleanPayload = {};
      const directFields = [
        'title',
        'department',
        'description',
        'location',
        'employmentType',
        'workplaceType',
        'experienceLevel',
        'currency',
        'status'
      ];
      directFields.forEach((f) => {
        if (payload[f] !== undefined) cleanPayload[f] = payload[f];
      });

      if (payload.requirements !== undefined) {
        cleanPayload.requirements = Array.isArray(payload.requirements)
          ? payload.requirements
          : payload.requirements.split('\n').map((s) => s.trim()).filter(Boolean);
      }
      if (payload.responsibilities !== undefined) {
        cleanPayload.responsibilities = Array.isArray(payload.responsibilities)
          ? payload.responsibilities
          : payload.responsibilities.split('\n').map((s) => s.trim()).filter(Boolean);
      }
      if (payload.salaryMin !== undefined) {
        cleanPayload.salaryMin = payload.salaryMin !== null && payload.salaryMin !== '' ? Number(payload.salaryMin) : null;
      }
      if (payload.salaryMax !== undefined) {
        cleanPayload.salaryMax = payload.salaryMax !== null && payload.salaryMax !== '' ? Number(payload.salaryMax) : null;
      }

      const res = await apiClient.request(`/recruiter/jobs/${jobId}`, {
        method: 'PUT',
        body: JSON.stringify(cleanPayload)
      });
      return normalizeJob(res.data);
    } catch (error) {
      console.error('Error updating job:', error);
      throw error;
    }
  },

  updateJobStatus: async (jobId, status) => {
    try {
      const res = await apiClient.request(`/recruiter/jobs/${jobId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      return normalizeJob(res.data);
    } catch (error) {
      console.error('Error updating job status:', error);
      throw error;
    }
  },

  // 4. Applications
  getApplications: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);
      if (filters.status) params.append('status', filters.status);
      if (filters.jobId) params.append('jobId', filters.jobId);
      if (filters.search) params.append('search', filters.search);

      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiClient.request(`/recruiter/applications${qs}`, { method: 'GET' });
      const rawApps = res.data?.applications || res.data || [];
      const normalized = Array.isArray(rawApps) ? rawApps.map(normalizeApplication) : [];
      normalized.total = res.data?.total || normalized.length;
      normalized.page = res.data?.page || 1;
      normalized.limit = res.data?.limit || normalized.length;
      return normalized;
    } catch (error) {
      console.error('Error fetching applications:', error);
      throw error;
    }
  },

  getAllApplications: async (page = 1, limit = 50, status = null) => {
    const filters = { page, limit };
    if (status) filters.status = status;
    return recruiterService.getApplications(filters);
  },

  getApplicationById: async (applicationId) => {
    try {
      const res = await apiClient.request(`/recruiter/applications/${applicationId}`, { method: 'GET' });
      const data = res.data || {};
      const app = normalizeApplication(data.application);
      return {
        ...app,
        history: Array.isArray(data.history) ? data.history : [],
        candidateProfile: data.candidateProfile || null,
        primaryCv: data.primaryCv || null,
        interview: data.interview ? normalizeInterview(data.interview) : null
      };
    } catch (error) {
      console.error('Error fetching application detail:', error);
      throw error;
    }
  },

  updateApplicationStatus: async (applicationId, status, note = '') => {
    try {
      if (status === 'WITHDRAWN') {
        throw new Error('Recruiters are not allowed to set status to WITHDRAWN');
      }
      const res = await apiClient.request(`/recruiter/applications/${applicationId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          note: typeof note === 'string' ? note : ''
        })
      });
      return res.data;
    } catch (error) {
      console.error('Error updating application status:', error);
      throw error;
    }
  },

  // 5. Pipeline
  getPipeline: async (jobId = null) => {
    try {
      const qs = jobId ? `?jobId=${jobId}` : '';
      const res = await apiClient.request(`/recruiter/pipeline${qs}`, { method: 'GET' });
      const raw = res.data || {};
      const rawPipeline = raw.pipeline || {};

      const stages = [
        'SUBMITTED',
        'UNDER_REVIEW',
        'SHORTLISTED',
        'INTERVIEW',
        'OFFER',
        'HIRED',
        'REJECTED',
        'WITHDRAWN'
      ];

      const normalizedPipeline = {};
      stages.forEach((stage) => {
        normalizedPipeline[stage] = Array.isArray(rawPipeline[stage])
          ? rawPipeline[stage].map(normalizeApplication)
          : [];
      });

      return {
        pipeline: normalizedPipeline,
        counts: raw.counts || {}
      };
    } catch (error) {
      console.error('Error fetching pipeline:', error);
      throw error;
    }
  },

  getRecruitmentPipeline: async (jobId = null) => {
    return recruiterService.getPipeline(jobId);
  },

  // 6. Candidates
  getCandidates: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);
      if (filters.search) params.append('search', filters.search);
      if (filters.skills) params.append('skills', filters.skills);

      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiClient.request(`/recruiter/candidates${qs}`, { method: 'GET' });
      const rawList = res.data?.candidates || res.data || [];
      const normalized = Array.isArray(rawList)
        ? rawList.map((c) => ({
            ...c,
            id: c.id || c.userId || c._id?.toString(),
            userId: c.userId || c.id || c._id?.toString()
          }))
        : [];
      normalized.total = res.data?.total || normalized.length;
      normalized.page = res.data?.page || 1;
      normalized.limit = res.data?.limit || normalized.length;
      return normalized;
    } catch (error) {
      console.error('Error fetching candidates:', error);
      throw error;
    }
  },

  getCandidateById: async (candidateId) => {
    try {
      const res = await apiClient.request(`/recruiter/candidates/${candidateId}`, { method: 'GET' });
      const data = res.data || {};
      const cand = data.candidate || {};
      const prof = data.profile || {};
      const cv = data.primaryCv || null;

      return {
        id: cand.id || cand._id?.toString() || candidateId,
        userId: cand.userId || cand.id || cand._id?.toString() || candidateId,
        email: cand.email || '',
        firstName: cand.firstName || '',
        lastName: cand.lastName || '',
        avatarUrl: cand.avatarUrl || null,
        role: cand.role || 'CANDIDATE',
        isActive: cand.isActive !== undefined ? cand.isActive : true,
        createdAt: cand.createdAt,

        // CandidateProfile fields
        headline: prof.headline || '',
        phone: prof.phone || '',
        location: prof.location || '',
        summary: prof.summary || '',
        skills: Array.isArray(prof.skills) ? prof.skills : [],
        educations: Array.isArray(prof.educations) ? prof.educations : [],
        workExperiences: Array.isArray(prof.workExperiences) ? prof.workExperiences : [],
        linkedIn: prof.linkedIn || '',
        github: prof.github || '',
        portfolio: prof.portfolio || '',
        certifications: Array.isArray(prof.certifications) ? prof.certifications : [],

        // CV
        primaryCv: cv,

        // Direct candidate/profile objects for compatibility
        candidate: cand,
        profile: prof
      };
    } catch (error) {
      console.error('Error fetching candidate:', error);
      throw error;
    }
  },

  // 7. Interviews
  getInterviews: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);
      if (filters.status) params.append('status', filters.status);
      if (filters.type) params.append('type', filters.type);

      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiClient.request(`/recruiter/interviews${qs}`, { method: 'GET' });
      const rawList = res.data?.interviews || res.data || [];
      const normalized = Array.isArray(rawList) ? rawList.map(normalizeInterview) : [];
      normalized.total = res.data?.total || normalized.length;
      normalized.page = res.data?.page || 1;
      normalized.limit = res.data?.limit || normalized.length;
      return normalized;
    } catch (error) {
      console.error('Error fetching recruiter interviews:', error);
      throw error;
    }
  },

  scheduleInterview: async (payload) => {
    try {
      const res = await apiClient.request('/recruiter/interviews', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return normalizeInterview(res.data);
    } catch (error) {
      console.error('Error scheduling interview:', error);
      throw error;
    }
  },

  updateInterviewStatus: async (interviewId, status, cancellationReason = '') => {
    try {
      const body = { status };
      if (status === 'CANCELLED' && cancellationReason) {
        body.cancellationReason = String(cancellationReason).trim();
      }

      const res = await apiClient.request(`/recruiter/interviews/${interviewId}/status`, {
        method: 'PATCH',
        body: JSON.stringify(body)
      });
      return normalizeInterview(res.data);
    } catch (error) {
      console.error('Error updating interview status:', error);
      throw error;
    }
  }
};
