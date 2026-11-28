import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['buyer', 'seller', 'admin'], default: 'buyer', required: true },
    city: { type: String, trim: true, maxlength: 80, default: 'Bujumbura' },
    profileImageUrl: { type: String, trim: true, maxlength: 2048, default: '' },
    emailOrderUpdates: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export default mongoose.models.User ?? mongoose.model('User', userSchema)
