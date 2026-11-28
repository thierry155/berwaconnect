import mongoose from 'mongoose'

const reactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    type: { type: String, enum: ['like', 'dislike'], required: true },
  },
  { timestamps: true },
)

reactionSchema.index({ user: 1, product: 1 }, { unique: true })

export default mongoose.models.Reaction ?? mongoose.model('Reaction', reactionSchema)
