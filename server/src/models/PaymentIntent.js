import mongoose from 'mongoose';

const paymentIntentSchema = new mongoose.Schema(
  {
    referenceCode: { type: String, required: true, unique: true },
    guestName: { type: String, default: 'Event Guest' },
    photographer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Photographer',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    photoIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Photo' }],
    baseAmount: { type: Number, required: true },
    exactAmount: { type: Number, required: true },
    upiUri: { type: String, required: true },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'EXPIRED', 'LATE_PAYMENT_REVIEW'],
      default: 'PENDING',
    },
    expiresAt: { type: Date, required: true },
    confirmedAt: { type: Date },
    utrNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    payerVpa: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('PaymentIntent', paymentIntentSchema);