const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    boarding: { type: mongoose.Schema.Types.ObjectId, ref: 'Boarding', required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Inquiry', inquirySchema);