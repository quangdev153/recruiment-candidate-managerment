const mongoose = require('mongoose');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const RecruiterProfile = require('../models/RecruiterProfile');
const Notification = require('../models/Notification');
const { AppError } = require('../utils/error-handler');

class MessageService {
  /**
   * Helper to verify if user is a member of the conversation.
   * Throws 404 if conversation doesn't exist, 403 if user is not a participant.
   */
  async getVerifiedConversation(conversationId, userId) {
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      throw new AppError('Conversation not found', 404);
    }

    const candidateIdStr = conversation.candidateId?.toString();
    const recruiterIdStr = conversation.recruiterId?.toString();
    const userIdStr = userId.toString();

    if (candidateIdStr !== userIdStr && recruiterIdStr !== userIdStr) {
      throw new AppError('Forbidden: You are not a participant in this conversation', 403);
    }

    return conversation;
  }

  /**
   * GET /api/conversations
   * Returns conversations where authenticated user is either candidateId or recruiterId.
   */
  async getConversations(userId) {
    const query = {
      $or: [{ candidateId: userId }, { recruiterId: userId }],
    };

    const conversations = await Conversation.find(query)
      .populate('candidateId', 'firstName lastName avatarUrl email role')
      .populate('recruiterId', 'firstName lastName avatarUrl email role')
      .populate('applicationId', 'status appliedAt')
      .populate('jobId', 'title department location')
      .sort({ lastMessageAt: -1, createdAt: -1 });

    if (conversations.length === 0) {
      return [];
    }

    // Collect recruiter user IDs to enrich company information
    const recruiterUserIds = [
      ...new Set(
        conversations
          .map((c) => c.recruiterId?._id?.toString() || c.recruiterId?.toString())
          .filter(Boolean)
      ),
    ];

    const recruiterProfiles = await RecruiterProfile.find({
      userId: { $in: recruiterUserIds },
    });
    const companyMap = new Map();
    recruiterProfiles.forEach((rp) => {
      companyMap.set(rp.userId.toString(), rp.companyName || rp.company?.name || 'Company');
    });

    // For each conversation, find last message and unread count
    const dtoList = await Promise.all(
      conversations.map(async (conv) => {
        const isCandidate = conv.candidateId?._id?.toString() === userId.toString();
        const otherUserDoc = isCandidate ? conv.recruiterId : conv.candidateId;

        const recruiterUserId = conv.recruiterId?._id?.toString();
        const companyName = recruiterUserId ? companyMap.get(recruiterUserId) || 'Company' : 'Company';

        const otherUser = otherUserDoc
          ? {
              id: otherUserDoc._id,
              firstName: otherUserDoc.firstName,
              lastName: otherUserDoc.lastName,
              avatarUrl: otherUserDoc.avatarUrl || null,
              role: otherUserDoc.role,
              companyName: otherUserDoc.role === 'RECRUITER' ? companyName : undefined,
            }
          : {
              id: 'unknown',
              firstName: 'User',
              lastName: '',
              avatarUrl: null,
              role: 'USER',
            };

        // Last message
        const lastMsg = await Message.findOne({ conversationId: conv._id })
          .sort({ sentAt: -1, createdAt: -1 });

        // Unread count (messages sent by the other user that are not read yet)
        const unreadCount = await Message.countDocuments({
          conversationId: conv._id,
          senderUserId: { $ne: userId },
          readAt: null,
        });

        // Safe Job DTO
        const jobDto = conv.jobId
          ? {
              id: conv.jobId._id,
              title: conv.jobId.title,
              department: conv.jobId.department,
              location: conv.jobId.location,
              company: companyName,
            }
          : null;

        // Safe Application DTO
        const appDto = conv.applicationId
          ? {
              id: conv.applicationId._id,
              status: conv.applicationId.status,
              appliedAt: conv.applicationId.appliedAt,
            }
          : null;

        return {
          id: conv._id,
          candidateId: conv.candidateId?._id || conv.candidateId,
          recruiterId: conv.recruiterId?._id || conv.recruiterId,
          applicationId: conv.applicationId?._id || conv.applicationId || null,
          jobId: conv.jobId?._id || conv.jobId || null,
          otherUser,
          application: appDto,
          job: jobDto,
          lastMessage: lastMsg
            ? {
                id: lastMsg._id,
                conversationId: lastMsg.conversationId,
                senderUserId: lastMsg.senderUserId,
                content: lastMsg.content,
                sentAt: lastMsg.sentAt,
                readAt: lastMsg.readAt,
                // Client compatibility aliases
                text: lastMsg.content,
                timestamp: lastMsg.sentAt,
                senderId: lastMsg.senderUserId,
              }
            : null,
          lastMessageAt: conv.lastMessageAt || conv.updatedAt || conv.createdAt,
          unreadCount,
          // Compatibility aliases for older UI
          otherParticipantId: otherUser.id,
          messages: [],
        };
      })
    );

    return dtoList;
  }

  /**
   * GET /api/conversations/:conversationId
   * Returns conversation detail and safe context.
   */
  async getConversationById(conversationId, userId) {
    const conversation = await this.getVerifiedConversation(conversationId, userId);

    const populated = await Conversation.findById(conversation._id)
      .populate('candidateId', 'firstName lastName avatarUrl email role')
      .populate('recruiterId', 'firstName lastName avatarUrl email role')
      .populate('applicationId', 'status appliedAt')
      .populate('jobId', 'title department location');

    const recruiterProfile = await RecruiterProfile.findOne({
      userId: populated.recruiterId?._id,
    });
    const companyName = recruiterProfile?.companyName || 'Company';

    const candidate = populated.candidateId
      ? {
          id: populated.candidateId._id,
          firstName: populated.candidateId.firstName,
          lastName: populated.candidateId.lastName,
          avatarUrl: populated.candidateId.avatarUrl || null,
          role: populated.candidateId.role,
        }
      : null;

    const recruiter = populated.recruiterId
      ? {
          id: populated.recruiterId._id,
          firstName: populated.recruiterId.firstName,
          lastName: populated.recruiterId.lastName,
          avatarUrl: populated.recruiterId.avatarUrl || null,
          role: populated.recruiterId.role,
          companyName,
        }
      : null;

    const job = populated.jobId
      ? {
          id: populated.jobId._id,
          title: populated.jobId.title,
          department: populated.jobId.department,
          location: populated.jobId.location,
          company: companyName,
        }
      : null;

    const application = populated.applicationId
      ? {
          id: populated.applicationId._id,
          status: populated.applicationId.status,
          appliedAt: populated.applicationId.appliedAt,
        }
      : null;

    return {
      id: populated._id,
      candidate,
      recruiter,
      application,
      job,
      lastMessageAt: populated.lastMessageAt,
    };
  }

  /**
   * GET /api/conversations/:conversationId/messages
   * Returns ordered messages: oldest -> newest
   */
  async getMessages(conversationId, userId) {
    await this.getVerifiedConversation(conversationId, userId);

    const messages = await Message.find({ conversationId }).sort({ sentAt: 1, createdAt: 1 });

    return messages.map((m) => ({
      id: m._id,
      conversationId: m.conversationId,
      senderUserId: m.senderUserId,
      content: m.content,
      sentAt: m.sentAt,
      readAt: m.readAt,
      // Compatibility aliases
      senderId: m.senderUserId,
      text: m.content,
      timestamp: m.sentAt,
    }));
  }

  /**
   * POST /api/conversations/:conversationId/messages
   * Creates a new message, updates lastMessageAt, and notifies the recipient.
   */
  async sendMessage(conversationId, userId, body = {}) {
    const conversation = await this.getVerifiedConversation(conversationId, userId);

    const content = (body.content || body.text || '').trim();
    if (!content) {
      throw new AppError('Message content is required', 400);
    }

    const now = new Date();

    const message = await Message.create({
      conversationId: conversation._id,
      senderUserId: userId,
      content,
      sentAt: now,
      readAt: null,
    });

    conversation.lastMessageAt = now;
    await conversation.save();

    // Determine other participant
    const otherUserId =
      conversation.candidateId.toString() === userId.toString()
        ? conversation.recruiterId
        : conversation.candidateId;

    // Send notification to the other participant
    try {
      const sender = await User.findById(userId).select('firstName lastName role');
      const senderName = sender ? `${sender.firstName} ${sender.lastName}`.trim() : 'Someone';

      await Notification.create({
        userId: otherUserId,
        type: 'NEW_MESSAGE',
        title: 'New Message',
        message: `${senderName}: ${content.substring(0, 100)}`,
        referenceType: 'CONVERSATION',
        referenceId: conversation._id,
        isRead: false,
      });
    } catch (notifErr) {
      // Don't fail the message if notification creation encounters a non-critical error
      console.error('Failed to create message notification:', notifErr.message);
    }

    return {
      id: message._id,
      conversationId: message.conversationId,
      senderUserId: message.senderUserId,
      content: message.content,
      sentAt: message.sentAt,
      readAt: message.readAt,
      // Compatibility aliases
      senderId: message.senderUserId,
      text: message.content,
      timestamp: message.sentAt,
    };
  }

  /**
   * PATCH /api/conversations/:conversationId/read
   * Marks unread messages from the other user as read.
   */
  async markConversationRead(conversationId, userId) {
    const conversation = await this.getVerifiedConversation(conversationId, userId);

    const now = new Date();
    const result = await Message.updateMany(
      {
        conversationId: conversation._id,
        senderUserId: { $ne: userId },
        readAt: null,
      },
      {
        $set: { readAt: now },
      }
    );

    return {
      message: 'Conversation marked as read',
      modifiedCount: result.modifiedCount,
    };
  }

  /**
   * Helper to format a single conversation document into normalized DTO
   */
  async formatSingleConversation(conversationId, userId) {
    const conv = await Conversation.findById(conversationId)
      .populate('candidateId', 'firstName lastName avatarUrl email role')
      .populate('recruiterId', 'firstName lastName avatarUrl email role')
      .populate('applicationId', 'status appliedAt')
      .populate('jobId', 'title department location');

    if (!conv) return null;

    const recruiterUserId = conv.recruiterId?._id?.toString() || conv.recruiterId?.toString();
    const recruiterProfile = recruiterUserId
      ? await RecruiterProfile.findOne({ userId: recruiterUserId })
      : null;
    const companyName = recruiterProfile?.companyName || recruiterProfile?.company?.name || 'Company';

    const userIdStr = userId.toString();
    const isCandidate = (conv.candidateId?._id || conv.candidateId)?.toString() === userIdStr;
    const otherUserDoc = isCandidate ? conv.recruiterId : conv.candidateId;

    const otherUser = otherUserDoc
      ? {
          id: otherUserDoc._id,
          firstName: otherUserDoc.firstName,
          lastName: otherUserDoc.lastName,
          avatarUrl: otherUserDoc.avatarUrl || null,
          role: otherUserDoc.role,
          companyName: otherUserDoc.role === 'RECRUITER' ? companyName : undefined,
        }
      : {
          id: 'unknown',
          firstName: 'User',
          lastName: '',
          avatarUrl: null,
          role: 'USER',
        };

    const lastMsg = await Message.findOne({ conversationId: conv._id })
      .sort({ sentAt: -1, createdAt: -1 });

    const unreadCount = await Message.countDocuments({
      conversationId: conv._id,
      senderUserId: { $ne: userId },
      readAt: null,
    });

    const jobDto = conv.jobId
      ? {
          id: conv.jobId._id,
          title: conv.jobId.title,
          department: conv.jobId.department,
          location: conv.jobId.location,
          company: companyName,
        }
      : null;

    const appDto = conv.applicationId
      ? {
          id: conv.applicationId._id,
          status: conv.applicationId.status,
          appliedAt: conv.applicationId.appliedAt,
        }
      : null;

    return {
      id: conv._id,
      candidateId: conv.candidateId?._id || conv.candidateId,
      recruiterId: conv.recruiterId?._id || conv.recruiterId,
      applicationId: conv.applicationId?._id || conv.applicationId || null,
      jobId: conv.jobId?._id || conv.jobId || null,
      otherUser,
      job: jobDto,
      application: appDto,
      lastMessage: lastMsg
        ? {
            id: lastMsg._id,
            conversationId: lastMsg.conversationId,
            senderUserId: lastMsg.senderUserId,
            content: lastMsg.content,
            sentAt: lastMsg.sentAt,
            readAt: lastMsg.readAt,
            senderId: lastMsg.senderUserId,
            text: lastMsg.content,
            timestamp: lastMsg.sentAt,
          }
        : null,
      lastMessageAt: conv.lastMessageAt || conv.updatedAt || conv.createdAt,
      unreadCount,
      otherParticipantId: otherUser.id,
      messages: [],
    };
  }

  /**
   * POST /api/conversations/application/:applicationId
   * Gets or creates a Conversation strictly bound to the Application context.
   */
  async getOrCreateConversationByApplication(applicationId, user) {
    if (!applicationId || !mongoose.Types.ObjectId.isValid(applicationId)) {
      throw new AppError('Invalid application ID', 400);
    }

    if (user.role !== 'CANDIDATE' && user.role !== 'RECRUITER') {
      throw new AppError('Forbidden: Admin cannot participate in candidate/recruiter conversations', 403);
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      throw new AppError('Application not found', 404);
    }

    const job = await Job.findById(application.jobId);
    if (!job) {
      throw new AppError('Job not found', 404);
    }

    const userIdStr = user.id.toString();
    const candidateIdStr = (application.candidateId?._id || application.candidateId).toString();
    const recruiterIdStr = (job.recruiterId?._id || job.recruiterId).toString();

    if (user.role === 'CANDIDATE') {
      if (candidateIdStr !== userIdStr) {
        throw new AppError('Forbidden: You can only access conversations for your own applications', 403);
      }
    } else if (user.role === 'RECRUITER') {
      if (recruiterIdStr !== userIdStr) {
        throw new AppError('Forbidden: You can only access conversations for your own jobs', 403);
      }
    }

    let conversation = await Conversation.findOne({
      applicationId: application._id,
    });

    if (!conversation) {
      try {
        conversation = await Conversation.create({
          candidateId: application.candidateId,
          recruiterId: job.recruiterId,
          applicationId: application._id,
          jobId: job._id,
          lastMessageAt: null,
        });
      } catch (err) {
        if (err.code === 11000) {
          // Concurrent creation duplicate key recovery
          conversation = await Conversation.findOne({
            applicationId: application._id,
          });
        } else {
          throw err;
        }
      }
    }

    const formattedConv = await this.formatSingleConversation(conversation._id, user.id);
    return { conversation: formattedConv };
  }
}

module.exports = new MessageService();
