import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    location: { type: String, required: true },
    eventDate: { type: String, required: true },
    coverImage: { type: String, required: true },
    pricePerPhoto: { type: Number, required: true, default: 50 },

    // Event-Specific Payment Settings
    upiId: { type: String, required: true, lowercase: true, trim: true },
    bankName: { type: String, required: true, default: 'HDFC Bank' },
    trustedSenderDomain: { type: String, required: true, default: 'hdfcbank.net' },
    accountLast4: { type: String, required: true },

    photographer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Photographer',
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);