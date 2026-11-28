import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    verdict: {
      type: String,
      enum: ['ACCEPTED', 'REJECTED_UNTRUSTED', 'REJECTED_DUPLICATE', 'FLAGGED_LATE', 'UNMATCHED'],
      required: true,
    },
    reason: { type: String, required: true },
    senderEmail: { type: String },
    authStatus: { type: String },
    extractedAmount: { type: Number },
    extractedUtr: { type: String },
    matchedReferenceCode: { type: String },
    rawSubject: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('AuditLog', auditLogSchema);