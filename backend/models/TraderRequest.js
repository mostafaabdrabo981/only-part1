const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const traderRequestSchema = new Schema({
  userId: { type: String, required: true },
  userName: String,
  storeName: String,
  taxNumber: String,
  businessPhone: String,
  address: String,
  businessType: String,
  businessDescription: String,
  website: String,
  status: { type: String, default: 'pending' },
  requestDate: { type: Date, default: Date.now },
  approvedDate: Date,
  rejectedDate: Date,
  files: Schema.Types.Mixed
});

module.exports = mongoose.model('TraderRequest', traderRequestSchema);


