const mongoose = require('mongoose');

const applicationStatusHistorySchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    fromStatus: {
      type: String,
      enum: [
        'SUBMITTED',
        'UNDER_REVIEW',
        'SHORTLISTED',
        'INTERVIEW',
        'OFFER',
        'HIRED',
        'REJECTED',
        'WITHDRAWN',
      ],
      default: null,
    },
    toStatus: {
      type: String,
      enum: [
        'SUBMITTED',
        'UNDER_REVIEW',
        'SHORTLISTED',
        'INTERVIEW',
        'OFFER',
        'HIRED',
        'REJECTED',
        'WITHDRAWN',
      ],
      required: true,
    },
    changedByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      default: null,
    },
    changedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { timestamps: false }
);

applicationStatusHistorySchema.index({ applicationId: 1, changedAt: 1 });

module.exports = mongoose.model('ApplicationStatusHistory', applicationStatusHistorySchema);
