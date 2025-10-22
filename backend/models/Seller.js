const mongoose = require('mongoose');

const sellerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true, trim: true },
  storeName: { type: String, trim: true },
  logoUrl: { type: String },
  description: { type: String, maxlength: 2000 },
  storeUrlSlug: { type: String, unique: true, sparse: true },
  contact: {
    email: String,
    phone: String
  },
  verified: { type: Boolean, default: false },
  meta: {
    followers: { type: Number, default: 0 },
    rating: { type: Number, default: 0 }
  }
}, { timestamps: true });

// Indexes for fast lookup by slug and user and text search on name/description
sellerSchema.index({ storeUrlSlug: 1 });
sellerSchema.index({ userId: 1 });
sellerSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Seller', sellerSchema);




