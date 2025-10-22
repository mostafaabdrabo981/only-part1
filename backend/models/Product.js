const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'اسم المنتج مطلوب'],
    trim: true,
    maxlength: [100, 'اسم المنتج لا يمكن أن يكون أكثر من 100 حرف']
  },
  description: {
    type: String,
    required: [true, 'وصف المنتج مطلوب'],
    maxlength: [1000, 'وصف المنتج لا يمكن أن يكون أكثر من 1000 حرف']
  },
  price: {
    type: Number,
    required: [true, 'سعر المنتج مطلوب'],
    min: [0, 'السعر لا يمكن أن يكون سالب']
  },
  category: {
    type: String,
    required: [true, 'فئة المنتج مطلوبة'],
    enum: ['auto-parts', 'electronics', 'clothing', 'home', 'sports', 'books']
  },
  images: [{
    type: String,
    required: [true, 'صورة واحدة على الأقل مطلوبة']
  }],
  mainImage: {
    type: String,
    required: [true, 'الصورة الرئيسية مطلوبة']
  },
  stock: {
    type: Number,
    required: [true, 'الكمية المتوفرة مطلوبة'],
    min: [0, 'الكمية لا يمكن أن تكون سالبة'],
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'out-of-stock'],
    default: 'active'
  },
  traderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'معرف التاجر مطلوب']
  },
  tags: [String],
  specifications: {
    type: Map,
    of: String
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better performance
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ traderId: 1, status: 1 });

module.exports = mongoose.model('Product', productSchema);

