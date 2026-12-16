import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    persona: {
      type: String,
      enum: ['citizen', 'student', 'small_business', 'law_intern'],
      default: 'citizen',
    },
    city: { type: String, default: 'Delhi' },
  },
  { timestamps: true }
);

const encryptedChatSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, default: 'Encrypted Legal Consultation' },
    e2eEncrypted: { type: Boolean, default: true },
    ciphertext: { type: String, required: true },
    iv: { type: String, required: true },
    keyHint: { type: String, default: 'client-aes-gcm-256' },
  },
  { timestamps: true }
);

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    lawyerId: { type: String, required: true },
    lawyerName: { type: String, required: true },
    specialty: { type: String, required: true },
    city: { type: String, required: true },
    clientName: { type: String, required: true },
    clientEmail: { type: String, required: true },
    preferredSlot: { type: String, required: true },
    issueSummary: { type: String, required: true },
    status: { type: String, enum: ['confirmed', 'pending', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
export const EncryptedChatModel =
  mongoose.models.EncryptedChat || mongoose.model('EncryptedChat', encryptedChatSchema);
export const BookingModel = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
