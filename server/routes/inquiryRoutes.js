const express = require('express');
const router = express.Router();
const {
  createInquiry,
  getMyInquiries,
  getOwnerInquiries,
  updateInquiryStatus,
} = require('../controllers/inquiryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('student'), createInquiry);
router.get('/mine', protect, authorize('student'), getMyInquiries);
router.get('/owner', protect, authorize('owner'), getOwnerInquiries);
router.patch('/:id', protect, authorize('owner'), updateInquiryStatus);

module.exports = router;