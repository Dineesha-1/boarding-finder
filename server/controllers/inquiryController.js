const Inquiry = require('../models/Inquiry');
const Boarding = require('../models/Boarding');

// Student sends an inquiry about a boarding
exports.createInquiry = async (req, res) => {
  try {
    const inquiry = await Inquiry.create({
      student: req.user.id,
      boarding: req.body.boardingId,
      message: req.body.message,
    });
    res.status(201).json(inquiry);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Student: see my own inquiries
exports.getMyInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ student: req.user.id })
      .populate('boarding', 'title address')
      .sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Owner: see inquiries for all of my boardings
exports.getOwnerInquiries = async (req, res) => {
  try {
    const myBoardings = await Boarding.find({ owner: req.user.id }).select('_id');
    const inquiries = await Inquiry.find({ boarding: { $in: myBoardings.map((b) => b._id) } })
      .populate('boarding', 'title')
      .populate('student', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Owner accepts or rejects an inquiry
exports.updateInquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const inquiry = await Inquiry.findById(req.params.id).populate('boarding');
    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
    if (inquiry.boarding.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not your boarding' });
    }
    inquiry.status = status;
    await inquiry.save();
    res.json(inquiry);
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
};