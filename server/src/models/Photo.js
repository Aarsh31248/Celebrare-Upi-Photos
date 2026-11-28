import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    photoCode: { type: String, required: true },
    title: { type: String, required: true },
    previewUrl: { type: String, required: true },
    fullResUrl: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Photo', photoSchema);