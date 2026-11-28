import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    category: {
      type: String,
      required: true,
      enum: ['Vêtements', 'Chaussures', 'Chapeaux', 'Montres', 'Accessoires'],
    },
    description: { type: String, required: true, trim: true, minlength: 5, maxlength: 2000 },
    price: { type: Number, required: true, min: 0, validate: Number.isInteger },
    stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
    imageUrl: { type: String, trim: true, maxlength: 2048, default: '' },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    contactEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    workplace: { type: String, required: true, trim: true, maxlength: 120 },
    commentCount: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true },
)

export default mongoose.models.Product ?? mongoose.model('Product', productSchema)
