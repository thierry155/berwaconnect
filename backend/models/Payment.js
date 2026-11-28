import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    method: {
      type: String,
      enum: ['lumicash', 'ecocash', 'ihela', 'cash_on_delivery'],
      required: true,
    },
    amount: { type: Number, min: 0, required: true },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    transactionReference: { type: String, trim: true, maxlength: 100, default: '' },
    status: { type: String, enum: ['pending', 'confirmed', 'failed'], default: 'pending' },
    confirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    confirmedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

export default mongoose.models.Payment ?? mongoose.model('Payment', paymentSchema)
