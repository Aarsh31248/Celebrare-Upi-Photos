import mongoose from 'mongoose';

const photographerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    studioName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Photographer', photographerSchema);