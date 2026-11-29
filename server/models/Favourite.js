const mongoose = require('mongoose');

const favouriteSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    boarding: { type: mongoose.Schema.Types.ObjectId, ref: 'Boarding', required: true },
  },
  { timestamps: true }
);

// A student can save a boarding only once
favouriteSchema.index({ student: 1, boarding: 1 }, { unique: true });

module.exports = mongoose.model('Favourite', favouriteSchema);