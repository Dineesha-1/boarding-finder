const Message = require('../models/Message');
const Boarding = require('../models/Boarding');

// Check that the logged-in user is allowed in this conversation
// (the student of the conversation, or the owner of the boarding)
const canAccess = async (user, boardingId, studentId) => {
  const boarding = await Boarding.findById(boardingId);
  if (!boarding) return null;
  const isOwner = boarding.owner.toString() === user.id;
  const isStudent = studentId === user.id;
  return isOwner || isStudent ? boarding : null;
};

// Load all messages of one conversation
exports.getMessages = async (req, res) => {
  try {
    const { boardingId, studentId } = req.params;
    const boarding = await canAccess(req.user, boardingId, studentId);
    if (!boarding) return res.status(403).json({ message: 'Not allowed' });
    const messages = await Message.find({ boarding: boardingId, student: studentId }).sort({
      createdAt: 1,
    });
    res.json(messages);
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
};

// List the conversations of the logged-in user
exports.getConversations = async (req, res) => {
  try {
    let filter;
    if (req.user.role === 'owner') {
      const mine = await Boarding.find({ owner: req.user.id }).select('_id');
      filter = { boarding: { $in: mine.map((b) => b._id) } };
    } else {
      filter = { student: req.user.id };
    }

    // Newest message first, then keep one entry per conversation
    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })
      .populate('boarding', 'title')
      .populate('student', 'name');

    const seen = new Set();
    const conversations = [];
    for (const m of messages) {
      if (!m.boarding || !m.student) continue;
      const key = `${m.boarding._id}-${m.student._id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      conversations.push({
        boardingId: m.boarding._id,
        boardingTitle: m.boarding.title,
        studentId: m.student._id,
        studentName: m.student.name,
        lastMessage: m.text,
        updatedAt: m.createdAt,
      });
    }
    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports.canAccess = canAccess;