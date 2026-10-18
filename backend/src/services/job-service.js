const mongoose = require('mongoose');
const Job = require('../models/Job');
const RecruiterProfile = require('../models/RecruiterProfile');
const Application = require('../models/Application');
const ApplicationStatusHistory = require('../models/ApplicationStatusHistory');
const CV = require('../models/CV');
const Conversation = require('../models/Conversation');
const Notification = require('../models/Notification');
const { AppError } = require('../utils/error-handler');

/**
 * Helper to enrich jobs with company display info derived from RecruiterProfile
 */
async function enrichJobsWithCompany(jobs) {
  if (!jobs || jobs.length === 0) return [];
  const recruiterIds = [
    ...new Set(
      jobs
        .map((j) => (j.recruiterId?._id || j.recruiterId)?.toString())
        .filter(Boolean)
    ),
  ];

  const recruiterProfiles = await RecruiterProfile.find({
    userId: { $in: recruiterIds },
  });

  const profileMap = new Map();
  recruiterProfiles.forEach((rp) => {
    profileMap.set(rp.userId.toString(), rp);
  });

  return jobs.map((job) => {
    const jobObj = job.toObject ? job.toObject() : { ...job };
    const rId = (jobObj.recruiterId?._id || jobObj.recruiterId)?.toString();
    const rp = profileMap.get(rId);
    return {
      ...jobObj,
      company: {
        name: rp?.companyName || '',
        description: rp?.companyDescription || '',
        location: rp?.companyLocation || '',
        logoUrl: rp?.companyLogoUrl || null,
      },
    };
  });
}

class JobService {
  /**
   * GET /api/jobs - Public job search & list (PUBLISHED only)
   */
  async getJobs(options = {}) {
    const {
      page = 1,
      limit = 20,
      search,
      location,
      department,
      employmentType,
      workplaceType,
      experienceLevel,
      salaryMin,
      salaryMax,
      sort = '-createdAt',
    } = options;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    // Only PUBLISHED jobs are public
    const query = { status: 'PUBLISHED' };

    if (search && search.trim()) {
      const term = search.trim();
      query.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { department: { $regex: term, $options: 'i' } },
        { location: { $regex: term, $options: 'i' } },
      ];
    }

    if (location && location.trim()) {
      query.location = { $regex: location.trim(), $options: 'i' };
    }

    if (department && department.trim()) {
      query.department = { $regex: department.trim(), $options: 'i' };
    }

    if (employmentType && employmentType.trim()) {
      query.employmentType = employmentType.trim();
    }

    if (workplaceType && workplaceType.trim()) {
      query.workplaceType = workplaceType.trim();
    }

    if (experienceLevel && experienceLevel.trim()) {
      query.experienceLevel = experienceLevel.trim();
    }

    if (salaryMin !== undefined && salaryMin !== null && !isNaN(salaryMin)) {
      query.salaryMax = { $gte: Number(salaryMin) };
    }

    if (salaryMax !== undefined && salaryMax !== null && !isNaN(salaryMax)) {
      query.salaryMin = { $lte: Number(salaryMax) };
    }

    const [total, rawJobs] = await Promise.all([
      Job.countDocuments(query),
      Job.find(query)
        .populate('recruiterId', 'firstName lastName email avatarUrl')
        .sort(sort)
        .skip(skip)
        .limit(limitNum),
    ]);

    const jobs = await enrichJobsWithCompany(rawJobs);

    return {
      jobs,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  /**
   * GET /api/jobs/:jobId - Public job detail (PUBLISHED only)
   */
  async getJobDetails(jobId) {
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      throw new AppError('Job not found or no longer available', 404);
    }

    const job = await Job.findById(jobId).populate(
      'recruiterId',
      'firstName lastName email avatarUrl'
    );

    if (!job || job.status !== 'PUBLISHED') {
      throw new AppError('Job not found or no longer available', 404);
    }

    const enriched = await enrichJobsWithCompany([job]);
    return enriched[0];
  }

  /**
   * POST /api/jobs/:jobId/applications - Apply to a job (Candidate only)
   */
  async applyJob(jobId, candidateId, applicationData = {}) {
    const { cvId, coverLetter } = applicationData;

    // 1. Verify Job exists and is PUBLISHED
    const job = await Job.findById(jobId);
    if (!job || job.status !== 'PUBLISHED') {
      throw new AppError('Cannot apply. Job not found or is no longer open for applications', 400);
    }

    // 2. Reject duplicate application
    const existingApp = await Application.findOne({ candidateId, jobId });
    if (existingApp) {
      throw new AppError('You have already submitted an application for this position', 400);
    }

    // 3. Verify CV belongs to Candidate
    if (!cvId) {
      throw new AppError('A valid CV is required to apply', 400);
    }

    const cv = await CV.findOne({ _id: cvId, candidateId });
    if (!cv) {
      throw new AppError('Selected CV not found or does not belong to you', 400);
    }

    // 4. Create Application with status SUBMITTED & snapshot CV name and URL
    const application = await Application.create({
      candidateId,
      jobId: job._id,
      cvId: cv._id,
      submittedCvName: cv.fileName,
      submittedCvUrl: cv.fileUrl,
      coverLetter: typeof coverLetter === 'string' ? coverLetter.trim() : '',
      status: 'SUBMITTED',
      appliedAt: new Date(),
    });

    // 5. Create initial ApplicationStatusHistory
    const statusHistory = await ApplicationStatusHistory.create({
      applicationId: application._id,
      fromStatus: null,
      toStatus: 'SUBMITTED',
      changedByUserId: candidateId,
      note: 'Initial application submission by candidate',
      changedAt: new Date(),
    });

    // 6. Create Notification for Recruiter
    await Notification.create({
      userId: job.recruiterId,
      type: 'APPLICATION_STATUS_CHANGED',
      title: 'New Job Application',
      message: `A new candidate has applied for "${job.title}".`,
      referenceType: 'APPLICATION',
      referenceId: application._id,
      isRead: false,
    });

    // 7. Establish Conversation context for Candidate <-> Recruiter
    let conversation = await Conversation.findOne({ applicationId: application._id });
    if (!conversation) {
      conversation = await Conversation.create({
        candidateId,
        recruiterId: job.recruiterId,
        applicationId: application._id,
        jobId: job._id,
        lastMessageAt: null,
      });
    }

    return {
      application,
      statusHistory,
      conversation,
    };
  }
}

module.exports = new JobService();
