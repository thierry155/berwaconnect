import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        title: { type: String, required: true },
        quantity: { type: Number, min: 1, required: true },
        unitPrice: { type: Number, min: 0, required: true },
      },
    ],
    total: { type: Number, min: 0, required: true },
    shippingAddress: { type: String, required: true, trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: ['awaiting_payment', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'awaiting_payment',
    },
  },
  { timestamps: true },
)

export default mongoose.models.Order ?? mongoose.model('Order', orderSchema)
