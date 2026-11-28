import mongoose from 'mongoose'

const authSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  expiresAt: { type: Date, required: true, expires: 0 },
})

export default mongoose.models.AuthSession ?? mongoose.model('AuthSession', authSessionSchema)
