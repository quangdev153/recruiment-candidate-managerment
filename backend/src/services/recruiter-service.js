const Job = require('../models/Job');
const Application = require('../models/Application');
const ApplicationStatusHistory = require('../models/ApplicationStatusHistory');
const Interview = require('../models/Interview');
const User = require('../models/User');
const RecruiterProfile = require('../models/RecruiterProfile');
const CandidateProfile = require('../models/CandidateProfile');
const CV = require('../models/CV');
const Notification = require('../models/Notification');
const { AppError } = require('../utils/error-handler');

class RecruiterService {
  /**
   * Helper: format merged recruiter profile DTO
   */
  formatRecruiterProfileDTO(user, profile) {
    return {
      id: user._id.toString(),
      userId: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl || null,
      role: user.role,
      position: profile?.position || '',
      department: profile?.department || '',
      phone: profile?.phone || '',
      companyName: profile?.companyName || '',
      companyDescription: profile?.companyDescription || '',
      companyLocation: profile?.companyLocation || '',
      companyLogoUrl: profile?.companyLogoUrl || null,
      createdAt: profile?.createdAt || user.createdAt,
      updatedAt: profile?.updatedAt || user.updatedAt,
    };
  }

  /**
   * Helper: ensure recruiter profile exists
   */
  async getOrCreateRecruiterProfile(userId) {
    let profile = await RecruiterProfile.findOne({ userId });
    if (!profile) {
      profile = await RecruiterProfile.create({
        userId,
        position: '',
        department: '',
        phone: '',
        companyName: '',
        companyDescription: '',
        companyLocation: '',
        companyLogoUrl: null,
      });
    }
    return profile;
  }

  // ==========================================
  // PROFILE ENDPOINTS
  // ==========================================

  async getProfile(recruiterId) {
    const user = await User.findById(recruiterId);
    if (!user) throw new AppError('User not found', 404);

    const profile = await this.getOrCreateRecruiterProfile(recruiterId);
    return this.formatRecruiterProfileDTO(user, profile);
  }

  async updateProfile(recruiterId, updateData) {
    const user = await User.findById(recruiterId);
    if (!user) throw new AppError('User not found', 404);

    const {
      firstName,
      lastName,
      avatarUrl,
      position,
      department,
      phone,
      companyName,
      companyDescription,
      companyLocation,
      companyLogoUrl,
    } = updateData;

    // Update common identity fields in User
    if (firstName !== undefined) user.firstName = String(firstName).trim();
    if (lastName !== undefined) user.lastName = String(lastName).trim();
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
    await user.save();

    // Update recruiter-specific fields in RecruiterProfile
    const profile = await this.getOrCreateRecruiterProfile(recruiterId);
    if (position !== undefined) profile.position = String(position).trim();
    if (department !== undefined) profile.department = String(department).trim();
    if (phone !== undefined) profile.phone = String(phone).trim();
    if (companyName !== undefined) profile.companyName = String(companyName).trim();
    if (companyDescription !== undefined) profile.companyDescription = String(companyDescription).trim();
    if (companyLocation !== undefined) profile.companyLocation = String(companyLocation).trim();
    if (companyLogoUrl !== undefined) profile.companyLogoUrl = companyLogoUrl;
    await profile.save();

    return this.formatRecruiterProfileDTO(user, profile);
  }

  // ==========================================
  // JOB ENDPOINTS
  // ==========================================

  async createJob(recruiterId, jobData) {
    const {
      title,
      department = '',
      description,
      requirements = [],
      responsibilities = [],
      location,
      employmentType = 'FULL_TIME',
      workplaceType = 'ONSITE',
      experienceLevel = 'MID_LEVEL',
      salaryMin = null,
      salaryMax = null,
      currency = 'USD',
      status = 'PUBLISHED',
    } = jobData;

    if (!title || !description || !location) {
      throw new AppError('Title, description, and location are required', 400);
    }

    const validEmploymentTypes = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE'];
    if (!validEmploymentTypes.includes(employmentType)) {
      throw new AppError(`Invalid employmentType. Must be one of: ${validEmploymentTypes.join(', ')}`, 400);
    }

    const validWorkplaceTypes = ['ONSITE', 'HYBRID', 'REMOTE'];
    if (!validWorkplaceTypes.includes(workplaceType)) {
      throw new AppError(`Invalid workplaceType. Must be one of: ${validWorkplaceTypes.join(', ')}`, 400);
    }

    const validExperienceLevels = ['ENTRY_LEVEL', 'MID_LEVEL', 'SENIOR', 'LEAD'];
    if (!validExperienceLevels.includes(experienceLevel)) {
      throw new AppError(`Invalid experienceLevel. Must be one of: ${validExperienceLevels.join(', ')}`, 400);
    }

    const validStatuses = ['DRAFT', 'PUBLISHED', 'CLOSED'];
    if (!validStatuses.includes(status)) {
      throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
    }

    const job = new Job({
      recruiterId,
      title: title.trim(),
      department: department.trim(),
      description,
      requirements: Array.isArray(requirements) ? requirements : [],
      responsibilities: Array.isArray(responsibilities) ? responsibilities : [],
      location: location.trim(),
      employmentType,
      workplaceType,
      experienceLevel,
      salaryMin: salaryMin !== null && salaryMin !== undefined ? Number(salaryMin) : null,
      salaryMax: salaryMax !== null && salaryMax !== undefined ? Number(salaryMax) : null,
      currency: currency ? String(currency).trim().toUpperCase() : 'USD',
      status,
      publishedAt: status === 'PUBLISHED' ? new Date() : null,
      closedAt: status === 'CLOSED' ? new Date() : null,
    });

    await job.save();

    // Attach recruiter company display info
    const profile = await RecruiterProfile.findOne({ userId: recruiterId });
    return {
      ...job.toObject(),
      company: {
        name: profile?.companyName || '',
        description: profile?.companyDescription || '',
        location: profile?.companyLocation || '',
        logoUrl: profile?.companyLogoUrl || null,
      },
    };
  }

  async getRecruiterJobs(recruiterId, options = {}) {
    const {
      page = 1,
      limit = 20,
      status,
      search,
      employmentType,
      workplaceType,
      experienceLevel,
    } = options;

    const query = { recruiterId };
    if (status) query.status = status;
    if (employmentType) query.employmentType = employmentType;
    if (workplaceType) query.workplaceType = workplaceType;
    if (experienceLevel) query.experienceLevel = experienceLevel;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [jobs, total] = await Promise.all([
      Job.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Job.countDocuments(query),
    ]);

    // Count applications for each job
    const jobIds = jobs.map((j) => j._id);
    const appCounts = await Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: '$jobId', count: { $sum: 1 } } },
    ]);
    const countMap = appCounts.reduce((acc, curr) => {
      acc[curr._id.toString()] = curr.count;
      return acc;
    }, {});

    const profile = await RecruiterProfile.findOne({ userId: recruiterId });
    const company = {
      name: profile?.companyName || '',
      description: profile?.companyDescription || '',
      location: profile?.companyLocation || '',
      logoUrl: profile?.companyLogoUrl || null,
    };

    const formattedJobs = jobs.map((job) => ({
      ...job.toObject(),
      company,
      applicationCount: countMap[job._id.toString()] || 0,
    }));

    return { jobs: formattedJobs, total, page, limit };
  }

  async getJobDetail(jobId, recruiterId) {
    const job = await Job.findById(jobId);
    if (!job) throw new AppError('Job not found', 404);

    if (job.recruiterId.toString() !== recruiterId.toString()) {
      throw new AppError('Not authorized to access this job', 403);
    }

    const profile = await RecruiterProfile.findOne({ userId: recruiterId });
    const applicationCount = await Application.countDocuments({ jobId: job._id });

    return {
      ...job.toObject(),
      company: {
        name: profile?.companyName || '',
        description: profile?.companyDescription || '',
        location: profile?.companyLocation || '',
        logoUrl: profile?.companyLogoUrl || null,
      },
      applicationCount,
    };
  }

  async updateJob(jobId, recruiterId, updateData) {
    const job = await Job.findById(jobId);
    if (!job) throw new AppError('Job not found', 404);

    if (job.recruiterId.toString() !== recruiterId.toString()) {
      throw new AppError('Not authorized to update this job', 403);
    }

    const {
      title,
      department,
      description,
      requirements,
      responsibilities,
      location,
      employmentType,
      workplaceType,
      experienceLevel,
      salaryMin,
      salaryMax,
      currency,
      status,
    } = updateData;

    if (title !== undefined) job.title = title.trim();
    if (department !== undefined) job.department = department.trim();
    if (description !== undefined) job.description = description;
    if (requirements !== undefined) job.requirements = Array.isArray(requirements) ? requirements : [];
    if (responsibilities !== undefined) job.responsibilities = Array.isArray(responsibilities) ? responsibilities : [];
    if (location !== undefined) job.location = location.trim();
    if (employmentType !== undefined) {
      const validEmploymentTypes = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE'];
      if (!validEmploymentTypes.includes(employmentType)) {
        throw new AppError('Invalid employmentType', 400);
      }
      job.employmentType = employmentType;
    }
    if (workplaceType !== undefined) {
      const validWorkplaceTypes = ['ONSITE', 'HYBRID', 'REMOTE'];
      if (!validWorkplaceTypes.includes(workplaceType)) {
        throw new AppError('Invalid workplaceType', 400);
      }
      job.workplaceType = workplaceType;
    }
    if (experienceLevel !== undefined) {
      const validExperienceLevels = ['ENTRY_LEVEL', 'MID_LEVEL', 'SENIOR', 'LEAD'];
      if (!validExperienceLevels.includes(experienceLevel)) {
        throw new AppError('Invalid experienceLevel', 400);
      }
      job.experienceLevel = experienceLevel;
    }
    if (salaryMin !== undefined) job.salaryMin = salaryMin !== null ? Number(salaryMin) : null;
    if (salaryMax !== undefined) job.salaryMax = salaryMax !== null ? Number(salaryMax) : null;
    if (currency !== undefined) job.currency = currency ? String(currency).trim().toUpperCase() : 'USD';

    if (status !== undefined) {
      const validStatuses = ['DRAFT', 'PUBLISHED', 'CLOSED'];
      if (!validStatuses.includes(status)) {
        throw new AppError('Invalid status', 400);
      }
      if (status === 'PUBLISHED' && job.status !== 'PUBLISHED') {
        job.publishedAt = job.publishedAt || new Date();
        job.closedAt = null;
      } else if (status === 'CLOSED' && job.status !== 'CLOSED') {
        job.closedAt = new Date();
      }
      job.status = status;
    }

    await job.save();

    const profile = await RecruiterProfile.findOne({ userId: recruiterId });
    return {
      ...job.toObject(),
      company: {
        name: profile?.companyName || '',
        description: profile?.companyDescription || '',
        location: profile?.companyLocation || '',
        logoUrl: profile?.companyLogoUrl || null,
      },
    };
  }

  async updateJobStatus(jobId, recruiterId, status) {
    const validStatuses = ['DRAFT', 'PUBLISHED', 'CLOSED'];
    if (!validStatuses.includes(status)) {
      throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
    }

    const job = await Job.findById(jobId);
    if (!job) throw new AppError('Job not found', 404);

    if (job.recruiterId.toString() !== recruiterId.toString()) {
      throw new AppError('Not authorized to update status for this job', 403);
    }

    if (status === 'PUBLISHED') {
      job.publishedAt = job.publishedAt || new Date();
      job.closedAt = null;
    } else if (status === 'CLOSED') {
      job.closedAt = new Date();
    }
    job.status = status;

    await job.save();
    return job;
  }

  // ==========================================
  // APPLICATION ENDPOINTS
  // ==========================================

  async getApplications(recruiterId, options = {}) {
    const { page = 1, limit = 20, status, jobId, search } = options;

    // Get all jobs owned by recruiter
    const recruiterJobs = await Job.find({ recruiterId }).select('_id');
    const ownedJobIds = recruiterJobs.map((j) => j._id);

    if (ownedJobIds.length === 0) {
      return { applications: [], total: 0, page, limit };
    }

    const query = { jobId: { $in: ownedJobIds } };

    if (jobId) {
      // Validate that recruiter owns this requested jobId
      const ownsRequestedJob = ownedJobIds.some((id) => id.toString() === jobId.toString());
      if (!ownsRequestedJob) {
        throw new AppError('Not authorized to access applications for this job', 403);
      }
      query.jobId = jobId;
    }

    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('candidateId', 'firstName lastName email avatarUrl')
        .populate('jobId', 'title department location employmentType status')
        .populate('cvId', 'fileName fileUrl fileSize isPrimary')
        .skip(skip)
        .limit(limit)
        .sort({ appliedAt: -1 }),
      Application.countDocuments(query),
    ]);

    return { applications, total, page, limit };
  }

  async getApplicationDetail(applicationId, recruiterId) {
    const application = await Application.findById(applicationId)
      .populate('candidateId', 'firstName lastName email avatarUrl')
      .populate('jobId')
      .populate('cvId');

    if (!application) throw new AppError('Application not found', 404);

    // Verify recruiter owns the job associated with this application
    if (!application.jobId || application.jobId.recruiterId.toString() !== recruiterId.toString()) {
      throw new AppError('Not authorized to access this application', 403);
    }

    // Retrieve status history
    const history = await ApplicationStatusHistory.find({ applicationId: application._id })
      .populate('changedByUserId', 'firstName lastName email role')
      .sort({ changedAt: 1 });

    // Retrieve candidate profile and primary CV for comprehensive candidate context
    const candidateProfile = await CandidateProfile.findOne({ userId: application.candidateId._id });
    const primaryCv = await CV.findOne({ candidateId: application.candidateId._id, isPrimary: true });

    // Retrieve active or latest interview if any
    const activeInterview = await Interview.findOne({ applicationId: application._id, status: 'SCHEDULED' })
      .populate('candidateId', 'firstName lastName email avatarUrl')
      .populate('jobId', 'title department location')
      .sort({ scheduledAt: -1 });
    const latestInterview = activeInterview || await Interview.findOne({ applicationId: application._id })
      .populate('candidateId', 'firstName lastName email avatarUrl')
      .populate('jobId', 'title department location')
      .sort({ createdAt: -1 });

    return {
      application,
      history,
      candidateProfile: candidateProfile || null,
      primaryCv: primaryCv || null,
      interview: latestInterview || null,
    };
  }

  async updateApplicationStatus(applicationId, recruiterId, updateData) {
    const { status, note, reason } = updateData;

    const validStatuses = [
      'SUBMITTED',
      'UNDER_REVIEW',
      'SHORTLISTED',
      'INTERVIEW',
      'OFFER',
      'HIRED',
      'REJECTED',
    ];

    if (status === 'WITHDRAWN') {
      throw new AppError('Recruiters are not allowed to set application status to WITHDRAWN', 400);
    }

    if (!status || !validStatuses.includes(status)) {
      throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
    }

    const application = await Application.findById(applicationId);
    if (!application) throw new AppError('Application not found', 404);

    // Verify recruiter owns the job
    const job = await Job.findById(application.jobId);
    if (!job || job.recruiterId.toString() !== recruiterId.toString()) {
      throw new AppError('Not authorized to update status for this application', 403);
    }

    const fromStatus = application.status;
    const toStatus = status;

    const validTransitions = {
      SUBMITTED: ['UNDER_REVIEW', 'SHORTLISTED', 'REJECTED'],
      UNDER_REVIEW: ['SHORTLISTED', 'REJECTED'],
      SHORTLISTED: ['REJECTED'],
      INTERVIEW: ['OFFER', 'REJECTED'],
      OFFER: [],
      HIRED: [],
      REJECTED: [],
      WITHDRAWN: [],
    };

    const allowedTransitions = validTransitions[fromStatus] || [];
    if (!allowedTransitions.includes(toStatus)) {
      throw new AppError(
        `Invalid status transition from ${fromStatus} to ${toStatus}. Allowed transitions: ${
          allowedTransitions.length > 0 ? allowedTransitions.join(', ') : 'None (Terminal state)'
        }`,
        400
      );
    }

    // Update Application status
    application.status = toStatus;
    await application.save();

    // Create ApplicationStatusHistory
    const statusHistory = await ApplicationStatusHistory.create({
      applicationId: application._id,
      fromStatus,
      toStatus,
      changedByUserId: recruiterId,
      note: note || reason || `Status updated from ${fromStatus} to ${toStatus}`,
      changedAt: new Date(),
    });

    // Create Candidate Notification
    await Notification.create({
      userId: application.candidateId,
      type: 'APPLICATION_STATUS_CHANGED',
      title: 'Application Status Updated',
      message: `Your application for "${job.title}" has been moved to ${toStatus}.`,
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
  // PIPELINE (Derived from Application collection)
  // ==========================================

  async getPipeline(recruiterId, options = {}) {
    const { jobId } = options;

    const recruiterJobs = await Job.find({ recruiterId }).select('_id');
    const ownedJobIds = recruiterJobs.map((j) => j._id);

    if (ownedJobIds.length === 0) {
      return {
        pipeline: {
          SUBMITTED: [],
          UNDER_REVIEW: [],
          SHORTLISTED: [],
          INTERVIEW: [],
          OFFER: [],
          HIRED: [],
          REJECTED: [],
          WITHDRAWN: [],
        },
        counts: {
          SUBMITTED: 0,
          UNDER_REVIEW: 0,
          SHORTLISTED: 0,
          INTERVIEW: 0,
          OFFER: 0,
          HIRED: 0,
          REJECTED: 0,
          WITHDRAWN: 0,
          total: 0,
        },
      };
    }

    const query = { jobId: { $in: ownedJobIds } };
    if (jobId) {
      const ownsJob = ownedJobIds.some((id) => id.toString() === jobId.toString());
      if (!ownsJob) {
        throw new AppError('Not authorized to access pipeline for this job', 403);
      }
      query.jobId = jobId;
    }

    const applications = await Application.find(query)
      .populate('candidateId', 'firstName lastName email avatarUrl')
      .populate('jobId', 'title department location')
      .populate('cvId', 'fileName fileUrl')
      .sort({ appliedAt: -1 });

    const pipeline = {
      SUBMITTED: [],
      UNDER_REVIEW: [],
      SHORTLISTED: [],
      INTERVIEW: [],
      OFFER: [],
      HIRED: [],
      REJECTED: [],
      WITHDRAWN: [],
    };

    applications.forEach((app) => {
      if (pipeline[app.status]) {
        pipeline[app.status].push(app);
      }
    });

    const counts = {
      SUBMITTED: pipeline.SUBMITTED.length,
      UNDER_REVIEW: pipeline.UNDER_REVIEW.length,
      SHORTLISTED: pipeline.SHORTLISTED.length,
      INTERVIEW: pipeline.INTERVIEW.length,
      OFFER: pipeline.OFFER.length,
      HIRED: pipeline.HIRED.length,
      REJECTED: pipeline.REJECTED.length,
      WITHDRAWN: pipeline.WITHDRAWN.length,
      total: applications.length,
    };

    return { pipeline, counts };
  }

  // ==========================================
  // CANDIDATE ENDPOINTS
  // ==========================================

  async getCandidates(options = {}) {
    const { page = 1, limit = 20, search, skills } = options;

    const query = { role: 'CANDIDATE', isActive: true };
    const skip = (page - 1) * limit;

    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query).skip(skip).limit(limit).select('-passwordHash').sort({ createdAt: -1 }),
      User.countDocuments(query),
    ]);

    const userIds = users.map((u) => u._id);
    const profiles = await CandidateProfile.find({ userId: { $in: userIds } });
    const profileMap = profiles.reduce((acc, curr) => {
      acc[curr.userId.toString()] = curr;
      return acc;
    }, {});

    const candidates = users.map((u) => {
      const prof = profileMap[u._id.toString()];
      return {
        id: u._id.toString(),
        userId: u._id.toString(),
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        avatarUrl: u.avatarUrl || null,
        headline: prof?.headline || '',
        location: prof?.location || '',
        skills: prof?.skills || [],
        createdAt: u.createdAt,
      };
    });

    // Optional skill filtering in-memory if skills parameter provided
    let filteredCandidates = candidates;
    if (skills) {
      const skillList = String(skills).toLowerCase().split(',').map((s) => s.trim());
      filteredCandidates = candidates.filter((c) =>
        skillList.some((s) => c.skills.map((sk) => sk.toLowerCase()).includes(s))
      );
    }

    return { candidates: filteredCandidates, total, page, limit };
  }

  async getCandidateProfile(candidateId) {
    const user = await User.findOne({ _id: candidateId, role: 'CANDIDATE' }).select('-passwordHash');
    if (!user) throw new AppError('Candidate not found', 404);

    const profile = await CandidateProfile.findOne({ userId: candidateId });
    const primaryCv = await CV.findOne({ candidateId, isPrimary: true });
    const latestCv = !primaryCv ? await CV.findOne({ candidateId }).sort({ uploadedAt: -1 }) : null;

    return {
      candidate: {
        id: user._id.toString(),
        userId: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl || null,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
      profile: profile || {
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
      },
      primaryCv: primaryCv || latestCv || null,
    };
  }

  // ==========================================
  // INTERVIEW ENDPOINTS
  // ==========================================

  async getInterviews(recruiterId, options = {}) {
    const { status, type, page = 1, limit = 20 } = options;

    const query = { recruiterId };
    if (status) query.status = status;
    if (type) query.type = type;

    const skip = (page - 1) * limit;

    const [interviews, total] = await Promise.all([
      Interview.find(query)
        .populate('candidateId', 'firstName lastName email avatarUrl')
        .populate('jobId', 'title department location')
        .populate('applicationId', 'status')
        .skip(skip)
        .limit(limit)
        .sort({ scheduledAt: 1 }),
      Interview.countDocuments(query),
    ]);

    return { interviews, total, page, limit };
  }

  async scheduleInterview(recruiterId, interviewData) {
    const {
      applicationId,
      scheduledAt,
      durationMinutes,
      type,
      meetingLink,
      location,
      notes,
    } = interviewData;

    // 1. Find Application
    if (!applicationId) {
      throw new AppError('Application ID is required', 400);
    }
    const application = await Application.findById(applicationId);
    if (!application) {
      throw new AppError('Application not found', 404);
    }

    // 2. Verify Job ownership
    const job = await Job.findById(application.jobId);
    if (!job || job.recruiterId.toString() !== recruiterId.toString()) {
      throw new AppError('Not authorized to schedule interview for this application', 403);
    }

    // 3. Verify current Application status is SHORTLISTED
    if (application.status !== 'SHORTLISTED') {
      throw new AppError('Interview can only be scheduled for applications with SHORTLISTED status', 400);
    }

    // 4. Validate scheduledAt > current time
    if (!scheduledAt) {
      throw new AppError('scheduledAt is required', 400);
    }
    const scheduledDate = new Date(scheduledAt);
    if (isNaN(scheduledDate.getTime())) {
      throw new AppError('Invalid scheduledAt date format', 400);
    }
    if (scheduledDate <= new Date()) {
      throw new AppError('scheduledAt must be in the future', 400);
    }

    // Validate durationMinutes > 0
    const duration = Number(durationMinutes !== undefined ? durationMinutes : 60);
    if (isNaN(duration) || duration <= 0) {
      throw new AppError('durationMinutes must be a positive number', 400);
    }

    // Validate type in ONLINE | ONSITE | PHONE
    const allowedTypes = ['ONLINE', 'ONSITE', 'PHONE'];
    if (!type || !allowedTypes.includes(type)) {
      throw new AppError(`type must be one of: ${allowedTypes.join(', ')}`, 400);
    }

    // Type-specific requirements
    if (type === 'ONLINE') {
      if (!meetingLink || !String(meetingLink).trim()) {
        throw new AppError('meetingLink is required for ONLINE interviews', 400);
      }
    }
    if (type === 'ONSITE') {
      if (!location || !String(location).trim()) {
        throw new AppError('location is required for ONSITE interviews', 400);
      }
    }

    // 6. Prevent duplicate active Interview for the same Application
    const existingActive = await Interview.findOne({
      applicationId: application._id,
      status: 'SCHEDULED',
    });
    if (existingActive) {
      throw new AppError('An active interview is already scheduled for this application', 400);
    }

    // 7. Create Interview
    const interview = await Interview.create({
      applicationId: application._id,
      candidateId: application.candidateId,
      recruiterId,
      jobId: application.jobId,
      scheduledAt: scheduledDate,
      durationMinutes: duration,
      type,
      meetingLink: type === 'ONLINE' ? String(meetingLink).trim() : (meetingLink ? String(meetingLink).trim() : null),
      location: type === 'ONSITE' ? String(location).trim() : (location ? String(location).trim() : null),
      status: 'SCHEDULED',
      notes: notes ? String(notes).trim() : '',
    });

    // 8. Update Application.status = 'INTERVIEW'
    application.status = 'INTERVIEW';
    await application.save();

    // 9. Create ApplicationStatusHistory
    await ApplicationStatusHistory.create({
      applicationId: application._id,
      fromStatus: 'SHORTLISTED',
      toStatus: 'INTERVIEW',
      changedByUserId: recruiterId,
      note: notes ? `Interview scheduled: ${String(notes).trim()}` : 'Interview scheduled',
      changedAt: new Date(),
    });

    // 10. Create Candidate Notification
    await Notification.create({
      userId: application.candidateId,
      type: 'INTERVIEW_SCHEDULED',
      title: 'Interview Scheduled',
      message: `An interview has been scheduled for your application to ${job.title}`,
      referenceType: 'INTERVIEW',
      referenceId: interview._id,
      isRead: false,
    });

    const populatedInterview = await Interview.findById(interview._id)
      .populate('candidateId', 'firstName lastName email avatarUrl')
      .populate('jobId', 'title department location');

    return populatedInterview;
  }

  async updateInterviewStatus(interviewId, recruiterId, updateData) {
    const { status, cancellationReason } = updateData;

    const allowedStatuses = ['COMPLETED', 'CANCELLED'];
    if (!status || !allowedStatuses.includes(status)) {
      throw new AppError('Interview status update supports only COMPLETED or CANCELLED', 400);
    }

    const interview = await Interview.findById(interviewId);
    if (!interview) throw new AppError('Interview not found', 404);

    if (interview.recruiterId.toString() !== recruiterId.toString()) {
      throw new AppError('Not authorized to update this interview', 403);
    }

    interview.status = status;
    if (status === 'CANCELLED' && cancellationReason) {
      interview.cancellationReason = String(cancellationReason).trim();
    }

    await interview.save();

    // If cancelled, notify candidate
    if (status === 'CANCELLED') {
      const job = await Job.findById(interview.jobId);
      await Notification.create({
        userId: interview.candidateId,
        type: 'INTERVIEW_CANCELLED',
        title: 'Interview Cancelled',
        message: `Your interview for "${job?.title || 'Job'}" has been cancelled.${cancellationReason ? ` Reason: ${cancellationReason}` : ''}`,
        referenceType: 'INTERVIEW',
        referenceId: interview._id,
        isRead: false,
      });
    }

    return interview;
  }

  // ==========================================
  // DASHBOARD
  // ==========================================

  async getDashboard(recruiterId) {
    const jobs = await Job.find({ recruiterId });
    const jobIds = jobs.map((j) => j._id);

    const activeJobs = jobs.filter((j) => j.status === 'PUBLISHED').length;
    const totalJobs = jobs.length;

    let totalApplications = 0;
    let hiredCount = 0;
    let recentApplications = [];
    let pipelineSummary = {
      SUBMITTED: 0,
      UNDER_REVIEW: 0,
      SHORTLISTED: 0,
      INTERVIEW: 0,
      OFFER: 0,
      HIRED: 0,
      REJECTED: 0,
      WITHDRAWN: 0,
    };

    if (jobIds.length > 0) {
      totalApplications = await Application.countDocuments({ jobId: { $in: jobIds } });
      hiredCount = await Application.countDocuments({ jobId: { $in: jobIds }, status: 'HIRED' });

      // Aggregate pipeline summary
      const statusCounts = await Application.aggregate([
        { $match: { jobId: { $in: jobIds } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]);
      statusCounts.forEach((sc) => {
        if (pipelineSummary[sc._id] !== undefined) {
          pipelineSummary[sc._id] = sc.count;
        }
      });

      recentApplications = await Application.find({ jobId: { $in: jobIds } })
        .populate('candidateId', 'firstName lastName email avatarUrl')
        .populate('jobId', 'title department')
        .sort({ appliedAt: -1 })
        .limit(5);
    }

    const now = new Date();
    const upcomingInterviews = await Interview.countDocuments({
      recruiterId,
      status: 'SCHEDULED',
      scheduledAt: { $gte: now },
    });

    const upcomingInterviewList = await Interview.find({
      recruiterId,
      status: 'SCHEDULED',
      scheduledAt: { $gte: now },
    })
      .populate('candidateId', 'firstName lastName email avatarUrl')
      .populate('jobId', 'title department')
      .sort({ scheduledAt: 1 })
      .limit(5);

    return {
      activeJobs,
      totalJobs,
      totalApplications,
      upcomingInterviews,
      hiredCount,
      pipelineSummary,
      recentApplications,
      upcomingInterviewList,
    };
  }
}

module.exports = new RecruiterService();
