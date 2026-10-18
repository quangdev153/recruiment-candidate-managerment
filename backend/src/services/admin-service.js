const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const RecruiterProfile = require('../models/RecruiterProfile');
const Notification = require('../models/Notification');
const { AppError } = require('../utils/error-handler');

class AdminService {
  /**
   * GET /api/admin/dashboard
   * Aggregates platform metrics dynamically from existing collections.
   * No AdminDashboard model is used.
   */
  async getDashboard() {
    const [
      totalUsers,
      totalCandidates,
      totalRecruiters,
      activeJobs,
      totalApplications,
      hiredCount,
      recentUsersRaw,
      recentJobsRaw,
      appStatusGroups,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'CANDIDATE' }),
      User.countDocuments({ role: 'RECRUITER' }),
      Job.countDocuments({ status: 'PUBLISHED' }),
      Application.countDocuments(),
      Application.countDocuments({ status: 'HIRED' }),
      User.find()
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .limit(5),
      Job.find()
        .populate('recruiterId', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(5),
      Application.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Enrich recent jobs with company display info
    const recruiterIds = [
      ...new Set(
        recentJobsRaw
          .map((j) => (j.recruiterId?._id || j.recruiterId)?.toString())
          .filter(Boolean)
      ),
    ];

    const recruiterProfiles = await RecruiterProfile.find({
      userId: { $in: recruiterIds },
    });
    const companyMap = new Map();
    recruiterProfiles.forEach((rp) => {
      companyMap.set(rp.userId.toString(), rp.companyName || 'Not provided');
    });

    const recentJobs = recentJobsRaw.map((j) => {
      const recId = (j.recruiterId?._id || j.recruiterId)?.toString();
      const companyName = recId ? companyMap.get(recId) || 'Not provided' : 'Not provided';
      return {
        id: j._id,
        title: j.title,
        department: j.department,
        location: j.location,
        status: j.status,
        employmentType: j.employmentType,
        workplaceType: j.workplaceType,
        company: companyName,
        createdAt: j.createdAt,
        postedAt: j.publishedAt || j.createdAt,
      };
    });

    const recentUsers = recentUsersRaw.map((u) => ({
      id: u._id,
      email: u.email,
      role: u.role,
      firstName: u.firstName,
      lastName: u.lastName,
      name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
      avatarUrl: u.avatarUrl || null,
      isActive: u.isActive,
      createdAt: u.createdAt,
    }));

    // Build applicationSummary map
    const applicationSummary = {
      SUBMITTED: 0,
      UNDER_REVIEW: 0,
      SHORTLISTED: 0,
      INTERVIEW: 0,
      OFFER: 0,
      HIRED: 0,
      REJECTED: 0,
      WITHDRAWN: 0,
    };
    appStatusGroups.forEach((g) => {
      if (g._id in applicationSummary) {
        applicationSummary[g._id] = g.count;
      }
    });

    const totalAdmins = await User.countDocuments({ role: 'ADMIN' });

    return {
      totalUsers,
      totalCandidates,
      totalRecruiters,
      activeJobs,
      totalApplications,
      hiredCount,
      hired: hiredCount, // Frontend compatibility alias
      offers: applicationSummary.OFFER,
      recentUsers,
      recentJobs,
      userBreakdown: {
        candidates: totalCandidates,
        recruiters: totalRecruiters,
        admins: totalAdmins,
      },
      applicationSummary,
    };
  }

  /**
   * GET /api/admin/users
   * Query options: search, role, isActive, page, limit
   */
  async getUsers(options = {}) {
    const { page = 1, limit = 20, role, isActive, search } = options;
    const query = {};

    if (role && role !== 'ALL') {
      query.role = role;
    }

    if (isActive !== undefined && isActive !== null && isActive !== '') {
      query.isActive = isActive === true || isActive === 'true';
    }

    if (search && search.trim()) {
      const s = search.trim();
      query.$or = [
        { email: { $regex: s, $options: 'i' } },
        { firstName: { $regex: s, $options: 'i' } },
        { lastName: { $regex: s, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [total, rawUsers] = await Promise.all([
      User.countDocuments(query),
      User.find(query)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
    ]);

    const users = rawUsers.map((u) => ({
      id: u._id,
      email: u.email,
      role: u.role,
      firstName: u.firstName,
      lastName: u.lastName,
      name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
      avatarUrl: u.avatarUrl || null,
      isActive: u.isActive,
      createdAt: u.createdAt,
    }));

    return {
      users,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  /**
   * PATCH /api/admin/users/:userId/status
   * Request body: { isActive: Boolean }
   * Enforces protection against self-deactivation and deactivating the last active Admin.
   */
  async updateUserStatus(targetUserId, currentAdminUserId, body = {}) {
    const user = await User.findById(targetUserId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (body.isActive === undefined || typeof body.isActive !== 'boolean') {
      throw new AppError('isActive field is required and must be a boolean', 400);
    }

    const newIsActive = body.isActive;

    // Rule 1: Prevent unsafe self-deactivation
    if (currentAdminUserId.toString() === user._id.toString() && newIsActive === false) {
      throw new AppError('Cannot deactivate your own administrator account', 400);
    }

    // Rule 2: Prevent accidental disabling of the final/only active Admin account
    if (user.role === 'ADMIN' && newIsActive === false) {
      const activeAdminCount = await User.countDocuments({
        role: 'ADMIN',
        isActive: true,
      });
      if (activeAdminCount <= 1) {
        throw new AppError('Cannot deactivate the last active administrator account', 400);
      }
    }

    user.isActive = newIsActive;
    await user.save();

    return {
      id: user._id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
      avatarUrl: user.avatarUrl || null,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  /**
   * GET /api/admin/jobs
   * Query options: search, status, page, limit
   * Dynamically enriches jobs with recruiter & company info.
   */
  async getJobs(options = {}) {
    const { page = 1, limit = 20, status, search } = options;
    const query = {};

    if (status && status !== 'ALL') {
      query.status = status;
    }

    if (search && search.trim()) {
      const s = search.trim();
      query.$or = [
        { title: { $regex: s, $options: 'i' } },
        { department: { $regex: s, $options: 'i' } },
        { location: { $regex: s, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [total, rawJobs] = await Promise.all([
      Job.countDocuments(query),
      Job.find(query)
        .populate('recruiterId', 'firstName lastName email avatarUrl')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
    ]);

    const recruiterIds = [
      ...new Set(
        rawJobs
          .map((j) => (j.recruiterId?._id || j.recruiterId)?.toString())
          .filter(Boolean)
      ),
    ];

    const recruiterProfiles = await RecruiterProfile.find({
      userId: { $in: recruiterIds },
    });
    const companyMap = new Map();
    recruiterProfiles.forEach((rp) => {
      companyMap.set(rp.userId.toString(), rp.companyName || 'Not provided');
    });

    const jobs = rawJobs.map((j) => {
      const recId = (j.recruiterId?._id || j.recruiterId)?.toString();
      const companyName = recId ? companyMap.get(recId) || 'Not provided' : 'Not provided';
      return {
        id: j._id,
        title: j.title,
        department: j.department,
        location: j.location,
        employmentType: j.employmentType,
        workplaceType: j.workplaceType,
        experienceLevel: j.experienceLevel,
        status: j.status,
        salaryMin: j.salaryMin,
        salaryMax: j.salaryMax,
        currency: j.currency,
        company: companyName,
        recruiter: j.recruiterId
          ? {
              id: j.recruiterId._id || j.recruiterId,
              name: `${j.recruiterId.firstName || ''} ${j.recruiterId.lastName || ''}`.trim(),
              email: j.recruiterId.email,
            }
          : null,
        createdAt: j.createdAt,
        publishedAt: j.publishedAt || null,
        closedAt: j.closedAt || null,
        postedAt: j.publishedAt || j.createdAt,
      };
    });

    return {
      jobs,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  /**
   * PATCH /api/admin/jobs/:jobId/close
   * Idempotently force-closes a job and optionally notifies the recruiter.
   */
  async forceCloseJob(jobId) {
    const job = await Job.findById(jobId);
    if (!job) {
      throw new AppError('Job not found', 404);
    }

    if (job.status === 'CLOSED') {
      return {
        job,
        message: 'Job is already closed',
      };
    }

    job.status = 'CLOSED';
    job.closedAt = new Date();
    await job.save();

    // Create notification for Recruiter
    try {
      await Notification.create({
        userId: job.recruiterId,
        type: 'JOB_CLOSED',
        title: 'Job Closed by Administrator',
        message: `Your job posting "${job.title}" has been closed by an administrator.`,
        referenceType: 'JOB',
        referenceId: job._id,
        isRead: false,
      });
    } catch (notifErr) {
      console.error('Failed to notify recruiter on force close:', notifErr.message);
    }

    return {
      job,
      message: 'Job closed successfully',
    };
  }
}

module.exports = new AdminService();
