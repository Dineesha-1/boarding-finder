const Boarding = require('../models/Boarding');
const User = require('../models/User');

// List boardings waiting for review
exports.getPendingBoardings = async (req, res) => {
  try {
    const boardings = await Boarding.find({ status: 'pending' })
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(boardings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Approve a boarding
exports.approveBoarding = async (req, res) => {
  try {
    const boarding = await Boarding.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', rejectionReason: '' },
      { new: true }
    );
    if (!boarding) return res.status(404).json({ message: 'Boarding not found' });
    res.json(boarding);
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
};

// Reject a boarding with a reason
exports.rejectBoarding = async (req, res) => {
  try {
    const boarding = await Boarding.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', rejectionReason: req.body.reason || 'Not specified' },
      { new: true }
    );
    if (!boarding) return res.status(404).json({ message: 'Boarding not found' });
    res.json(boarding);
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
};

// List all users (without passwords)
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete a user (an admin cannot delete their own account)
exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete yourself' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
};