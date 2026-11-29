const Review = require('../models/Review');

// List all reviews of one boarding (public)
exports.getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ boarding: req.params.id })
      .populate('student', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
};

// A student adds a review
exports.addReview = async (req, res) => {
  try {
    const review = await Review.create({
      boarding: req.params.id,
      student: req.user.id,
      rating: Number(req.body.rating),
      comment: req.body.comment,
    });
    res.status(201).json(review);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'You already reviewed this boarding' });
    }
    res.status(400).json({ message: err.message });
  }
};

// The student who wrote it, or an admin, can delete a review
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (review.student.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    await review.deleteOne();
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
};