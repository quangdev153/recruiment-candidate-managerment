const mongoose = require('mongoose');
const CandidateProfile = require('../models/CandidateProfile');
const User = require('../models/User');
const CV = require('../models/CV');
const Job = require('../models/Job');
const SavedJob = require('../models/SavedJob');
const Application = require('../models/Application');
const ApplicationStatusHistory = require('../models/ApplicationStatusHistory');
const Interview = require('../models/Interview');
const RecruiterProfile = require('../models/RecruiterProfile');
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
        .map((j) => {
          const rec = j.recruiterId?._id || j.recruiterId;
          return rec ? rec.toString() : null;
        })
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

class CandidateService {
  // ==========================================
  // DASHBOARD
  // ==========================================
  async getDashboard(candidateId) {
    const [
      totalApplications,
      activeApplications,
      totalSavedJobs,
      upcomingInterviews,
      apps,
      rawRecentApps,
      rawUpcomingInterviews,
    ] = await Promise.all([
      Application.countDocuments({ candidateId }),
      Application.countDocuments({
        candidateId,
        status: { $in: ['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'OFFER'] },
      }),
      SavedJob.countDocuments({ candidateId }),
      Interview.countDocuments({
        candidateId,
        status: 'SCHEDULED',
        scheduledAt: { $gte: new Date() },
      }),
      Application.find({ candidateId }).select('status'),
      Application.find({ candidateId })
        .populate('jobId', 'title department location employmentType workplaceType experienceLevel salaryMin salaryMax currency status recruiterId')
        .sort({ appliedAt: -1 })
        .limit(5),
      Interview.find({
        candidateId,
        status: 'SCHEDULED',
        scheduledAt: { $gte: new Date() },
      })
        .populate('jobId', 'title department location recruiterId')
        .populate('recruiterId', 'firstName lastName email')
        .sort({ scheduledAt: 1 })
        .limit(5),
    ]);

    const applicationStatusCounts = {
      SUBMITTED: 0,
      UNDER_REVIEW: 0,
      SHORTLISTED: 0,
      INTERVIEW: 0,
      OFFER: 0,
      HIRED: 0,
      REJECTED: 0,
      WITHDRAWN: 0,
    };
    apps.forEach((a) => {
      if (applicationStatusCounts[a.status] !== undefined) {
        applicationStatusCounts[a.status]++;
      }
    });

    // Extract jobs from recent applications to enrich with company data
    const recentJobs = rawRecentApps.map((a) => a.jobId).filter(Boolean);
    const enrichedRecentJobs = await enrichJobsWithCompany(recentJobs);
    const jobCompanyMap = new Map();
    enrichedRecentJobs.forEach((j) => {
      jobCompanyMap.set(j._id.toString(), j.company);
    });

    const recentApplications = rawRecentApps.map((a) => {
      const aObj = a.toObject();
      if (aObj.jobId && jobCompanyMap.has(aObj.jobId._id.toString())) {
        aObj.jobId.company = jobCompanyMap.get(aObj.jobId._id.toString());
      }
      return aObj;
    });

    // Extract jobs from upcoming interviews to enrich with company data
    const interviewJobs = rawUpcomingInterviews.map((i) => i.jobId).filter(Boolean);
    const enrichedInterviewJobs = await enrichJobsWithCompany(interviewJobs);
    const interviewJobCompanyMap = new Map();
    enrichedInterviewJobs.forEach((j) => {
      interviewJobCompanyMap.set(j._id.toString(), j.company);
    });

    const upcomingInterviewList = rawUpcomingInterviews.map((i) => {
      const iObj = i.toObject();
      if (iObj.jobId && interviewJobCompanyMap.has(iObj.jobId._id.toString())) {
        iObj.jobId.company = interviewJobCompanyMap.get(iObj.jobId._id.toString());
      }
      return iObj;
    });

    return {
      totalApplications,
      activeApplications,
      totalSavedJobs,
      upcomingInterviews,
      applicationStatusCounts,
      recentApplications,
      upcomingInterviewList,
    };
  }

  // ==========================================
  // PROFILE
  // ==========================================
  async getProfile(userId) {
    let profile = await CandidateProfile.findOne({ userId });
    if (!profile) {
      profile = await CandidateProfile.create({
        userId,
        headline: '',
        phone: '',
        location: '',
        summary: '',
        skills: [],
        educations: [],
        workExperiences: [],
        linkedIn: '',
        github: '',
        portfolio: '',
        certifications: [],
      });
    }

    const user = await User.findById(userId).select('firstName lastName email avatarUrl');

    return {
      ...profile.toObject(),
      user: {
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        avatarUrl: user?.avatarUrl || null,
      },
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      avatarUrl: user?.avatarUrl || null,
    };
  }

  async updateProfile(userId, data = {}) {
    let profile = await CandidateProfile.findOne({ userId });
    if (!profile) {
      profile = new CandidateProfile({ userId });
    }

    // 1. Update user identity fields if supplied
    if (data.firstName !== undefined || data.lastName !== undefined || data.avatarUrl !== undefined) {
      const userUpdates = {};
      if (data.firstName !== undefined) userUpdates.firstName = String(data.firstName).trim();
      if (data.lastName !== undefined) userUpdates.lastName = String(data.lastName).trim();
      if (data.avatarUrl !== undefined) userUpdates.avatarUrl = data.avatarUrl;
      await User.findByIdAndUpdate(userId, userUpdates);
    }

    // 2. Update flat CandidateProfile fields
    if (data.headline !== undefined) profile.headline = String(data.headline).trim();
    if (data.phone !== undefined) profile.phone = String(data.phone).trim();
    if (data.location !== undefined) profile.location = String(data.location).trim();
    if (data.summary !== undefined) profile.summary = String(data.summary).trim();
    if (data.linkedIn !== undefined) profile.linkedIn = String(data.linkedIn).trim();
    if (data.github !== undefined) profile.github = String(data.github).trim();
    if (data.portfolio !== undefined) profile.portfolio = String(data.portfolio).trim();

    if (data.skills !== undefined) {
      profile.skills = Array.isArray(data.skills)
        ? data.skills.map((s) => (typeof s === 'string' ? s.trim() : (s.name || String(s)).trim())).filter(Boolean)
        : [];
    }

    if (data.educations !== undefined) {
      profile.educations = Array.isArray(data.educations) ? data.educations : [];
    }

    if (data.workExperiences !== undefined) {
      profile.workExperiences = Array.isArray(data.workExperiences) ? data.workExperiences : [];
    }

    if (data.certifications !== undefined) {
      profile.certifications = Array.isArray(data.certifications) ? data.certifications : [];
    }

    await profile.save();

    const user = await User.findById(userId).select('firstName lastName email avatarUrl');

    return {
      ...profile.toObject(),
      user: {
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        avatarUrl: user?.avatarUrl || null,
      },
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      avatarUrl: user?.avatarUrl || null,
    };
  }

  // ==========================================
  // CV MANAGEMENT
  // ==========================================
  async getCVs(candidateId) {
    return CV.find({ candidateId }).sort({ isPrimary: -1, createdAt: -1 });
  }

  async createCV(candidateId, cvData = {}) {
    const { fileName, fileUrl, fileSize, fileType, isPrimary } = cvData;

    if (!fileName || !fileUrl) {
      throw new AppError('fileName and fileUrl are required', 400);
    }

    const existingCount = await CV.countDocuments({ candidateId });
    // First CV is automatically primary, or if explicitly requested
    const shouldBePrimary = existingCount === 0 || !!isPrimary;

    if (shouldBePrimary) {
      await CV.updateMany({ candidateId }, { isPrimary: false });
    }

    const cv = await CV.create({
      candidateId,
      fileName: fileName.trim(),
      fileUrl: fileUrl.trim(),
      fileSize: Number(fileSize) || 0,
      fileType: fileType || 'application/pdf',
      isPrimary: shouldBePrimary,
      uploadedAt: new Date(),
    });

    return cv;
  }

  async setPrimaryCV(candidateId, cvId) {
    const cv = await CV.findOne({ _id: cvId, candidateId });
    if (!cv) {
      throw new AppError('CV not found', 404);
    }

    await CV.updateMany({ candidateId }, { isPrimary: false });
    cv.isPrimary = true;
    await cv.save();

    return cv;
  }

  async deleteCV(candidateId, cvId) {
    const cv = await CV.findOne({ _id: cvId, candidateId });
    if (!cv) {
      throw new AppError('CV not found', 404);
    }

    const wasPrimary = cv.isPrimary;
    await CV.findByIdAndDelete(cv._id);

    // If deleted CV was primary, set the most recent remaining CV to primary
    if (wasPrimary) {
      const remaining = await CV.findOne({ candidateId }).sort({ createdAt: -1 });
      if (remaining) {
        remaining.isPrimary = true;
        await remaining.save();
      }
    }

    return { message: 'CV deleted successfully' };
  }

  // ==========================================
  // SAVED JOBS
  // ==========================================
  async saveJob(candidateId, jobId) {
    const job = await Job.findById(jobId);
    if (!job || job.status !== 'PUBLISHED') {
      throw new AppError('Job not found or no longer available to save', 404);
    }

    let saved = await SavedJob.findOne({ candidateId, jobId });
    if (!saved) {
      saved = await SavedJob.create({
        candidateId,
        jobId,
        savedAt: new Date(),
      });
    }

    return saved;
  }

  async getSavedJobs(candidateId) {
    const savedJobs = await SavedJob.find({ candidateId })
      .populate('jobId')
      .sort({ savedAt: -1 });

    // Filter out jobs that were removed or are not PUBLISHED
    const validSaved = savedJobs.filter((s) => s.jobId && s.jobId.status === 'PUBLISHED');

    const jobs = validSaved.map((s) => s.jobId);
    const enrichedJobs = await enrichJobsWithCompany(jobs);
    const companyMap = new Map();
    enrichedJobs.forEach((j) => {
      companyMap.set(j._id.toString(), j.company);
    });

    return validSaved.map((s) => {
      const sObj = s.toObject();
      if (sObj.jobId && companyMap.has(sObj.jobId._id.toString())) {
        sObj.jobId.company = companyMap.get(sObj.jobId._id.toString());
      }
      return sObj;
    });
  }

  async unsaveJob(candidateId, jobId) {
    const result = await SavedJob.findOneAndDelete({ candidateId, jobId });
    if (!result) {
      throw new AppError('Saved job not found', 404);
    }
    return { message: 'Job removed from saved jobs' };
  }

  // ==========================================
  // RECOMMENDED JOBS
  // ==========================================
  async getRecommendedJobs(candidateId, options = {}) {
    const { limit = 10 } = options;
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 10));

    const profile = await CandidateProfile.findOne({ userId: candidateId });
    const candidateSkills = (profile?.skills || []).map((s) => s.toLowerCase());
    const candidateLocation = (profile?.location || '').toLowerCase();

    const publishedJobs = await Job.find({ status: 'PUBLISHED' })
      .populate('recruiterId', 'firstName lastName email avatarUrl')
      .sort({ createdAt: -1 })
      .limit(limitNum * 3);

    const scoredJobs = publishedJobs.map((job) => {
      let score = 0;
      const requirements = (job.requirements || []).map((r) => r.toLowerCase());
      const jobTitle = (job.title || '').toLowerCase();
      const jobDesc = (job.description || '').toLowerCase();
      const jobLoc = (job.location || '').toLowerCase();

      if (candidateSkills.length > 0) {
        candidateSkills.forEach((skill) => {
          if (requirements.some((r) => r.includes(skill) || skill.includes(r))) {
            score += 25;
          } else if (jobTitle.includes(skill)) {
            score += 20;
          } else if (jobDesc.includes(skill)) {
            score += 10;
          }
        });
      } else {
        score = 50; // Base score if no skills specified yet
      }

      if (candidateLocation && jobLoc.includes(candidateLocation)) {
        score += 15;
      }

      return {
        job,
        score,
        matchPercentage: Math.min(100, Math.max(20, Math.round(score))),
      };
    });

    scoredJobs.sort((a, b) => b.score - a.score);
    const topScored = scoredJobs.slice(0, limitNum);

    const enrichedJobs = await enrichJobsWithCompany(topScored.map((item) => item.job));

    return topScored.map((item, index) => ({
      ...enrichedJobs[index],
      matchPercentage: item.matchPercentage,
    }));
  }

  // ==========================================
  // APPLICATIONS
  // ==========================================
  async getApplications(candidateId, options = {}) {
    const { status } = options;
    const query = { candidateId };
    if (status && status !== 'All') {
      query.status = status;
    }

    const apps = await Application.find(query)
      .populate('jobId', 'title department location employmentType workplaceType experienceLevel salaryMin salaryMax currency status recruiterId')
      .populate('cvId', 'fileName fileUrl fileSize isPrimary')
      .sort({ appliedAt: -1 });

    const jobs = apps.map((a) => a.jobId).filter(Boolean);
    const enrichedJobs = await enrichJobsWithCompany(jobs);
    const companyMap = new Map();
    enrichedJobs.forEach((j) => {
      companyMap.set(j._id.toString(), j.company);
    });

    return apps.map((a) => {
      const aObj = a.toObject();
      if (aObj.jobId && companyMap.has(aObj.jobId._id.toString())) {
        aObj.jobId.company = companyMap.get(aObj.jobId._id.toString());
      }
      return aObj;
    });
  }

  async getApplicationDetails(candidateId, applicationId) {
    const application = await Application.findById(applicationId)
      .populate('jobId')
      .populate('cvId');

    if (!application) {
      throw new AppError('Application not found', 404);
    }

    // Ownership enforcement
    if (application.candidateId.toString() !== candidateId.toString()) {
      throw new AppError('Not authorized to access this application', 403);
    }

    const statusHistory = await ApplicationStatusHistory.find({
      applicationId: application._id,
    }).sort({ changedAt: 1 });

    let company = null;
    if (application.jobId) {
      const enrichedJobs = await enrichJobsWithCompany([application.jobId]);
      company = enrichedJobs[0]?.company || null;
    }

    return {
      application,
      statusHistory,
      company,
    };
  }

  /**
   * PATCH /api/candidate/applications/:applicationId/offer-response
   * Candidate accepts or declines a job offer
   */
  async respondToOffer(candidateId, applicationId, decision) {
    if (!decision || (decision !== 'ACCEPT' && decision !== 'DECLINE')) {
      throw new AppError('Invalid decision. Must be ACCEPT or DECLINE', 400);
    }

    if (!applicationId || !mongoose.Types.ObjectId.isValid(applicationId)) {
      throw new AppError('Invalid application ID', 400);
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      throw new AppError('Application not found', 404);
    }

    // Authorization: Must belong to authenticated candidate
    if (application.candidateId.toString() !== candidateId.toString()) {
      throw new AppError('Not authorized to respond to offer for this application', 403);
    }

    // Application state validation: Must be in OFFER status
    if (application.status !== 'OFFER') {
      throw new AppError('Invalid offer response state: Application is not in OFFER status', 400);
    }

    const job = await Job.findById(application.jobId);
    if (!job) {
      throw new AppError('Job not found', 404);
    }

    const candidateUser = await User.findById(candidateId).select('firstName lastName');
    const candidateName = candidateUser ? `${candidateUser.firstName} ${candidateUser.lastName}`.trim() : 'Candidate';

    let toStatus;
    let note;
    let notifType;
    let notifTitle;
    let notifMessage;

    if (decision === 'ACCEPT') {
      toStatus = 'HIRED';
      note = 'Candidate accepted the job offer';
      notifType = 'OFFER_ACCEPTED';
      notifTitle = 'Job Offer Accepted';
      notifMessage = `${candidateName} has accepted your job offer for "${job.title}".`;
    } else {
      toStatus = 'REJECTED';
      note = 'Candidate declined the job offer';
      notifType = 'OFFER_DECLINED';
      notifTitle = 'Job Offer Declined';
      notifMessage = `${candidateName} has declined your job offer for "${job.title}".`;
    }

    // 1. Update Application status
    application.status = toStatus;
    await application.save();

    // 2. Create ApplicationStatusHistory
    const statusHistory = await ApplicationStatusHistory.create({
      applicationId: application._id,
      fromStatus: 'OFFER',
      toStatus,
      changedByUserId: candidateId,
      note,
      changedAt: new Date(),
    });

    // 3. Create Recruiter Notification
    await Notification.create({
      userId: job.recruiterId,
      type: notifType,
      title: notifTitle,
      message: notifMessage,
      referenceType: 'APPLICATION',
      referenceId: application._id,
      isRead: false,
    });

    return {
      application,
      statusHistory,
    };
  }

  // ==========================================
  // INTERVIEWS (READ-ONLY)
  // ==========================================
  async getInterviews(candidateId, options = {}) {
    const { status } = options;
    const query = { candidateId };
    if (status && status !== 'All') {
      query.status = status;
    }

    const interviews = await Interview.find(query)
      .populate('jobId', 'title department location recruiterId')
      .populate('recruiterId', 'firstName lastName email avatarUrl')
      .sort({ scheduledAt: -1 });

    const jobs = interviews.map((i) => i.jobId).filter(Boolean);
    const enrichedJobs = await enrichJobsWithCompany(jobs);
    const companyMap = new Map();
    enrichedJobs.forEach((j) => {
      companyMap.set(j._id.toString(), j.company);
    });

    return interviews.map((i) => {
      const iObj = i.toObject();
      if (iObj.jobId && companyMap.has(iObj.jobId._id.toString())) {
        iObj.jobId.company = companyMap.get(iObj.jobId._id.toString());
      }
      return iObj;
    });
  }
}

module.exports = new CandidateService();
