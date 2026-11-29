const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    boarding: { type: mongoose.Schema.Types.ObjectId, ref: 'Boarding', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: String,
  },
  { timestamps: true }
);

// One review per student per boarding
reviewSchema.index({ boarding: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);