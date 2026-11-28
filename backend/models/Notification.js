import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['order', 'payment'],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 500 },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    readAt: { type: Date, default: null },
    emailStatus: {
      type: String,
      enum: ['disabled', 'not_configured', 'sent', 'failed'],
      default: 'not_configured',
    },
  },
  { timestamps: true },
)

notificationSchema.index({ user: 1, createdAt: -1 })

export default mongoose.models.Notification ?? mongoose.model('Notification', notificationSchema)
