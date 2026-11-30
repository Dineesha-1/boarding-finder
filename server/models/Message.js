const mongoose = require('mongoose');

// One chat message between a student and an owner about one boarding
const messageSchema = new mongoose.Schema(
  {
    boarding: { type: mongoose.Schema.Types.ObjectId, ref: 'Boarding', required: true },
    // The student in this conversation (it identifies the conversation together with the boarding)
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);