const express = require('express');
const router = express.Router();
const {
  getFavourites,
  addFavourite,
  removeFavourite,
} = require('../controllers/favouriteController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Only students can use favourites
router.use(protect, authorize('student'));

router.get('/', getFavourites);
router.post('/:boardingId', addFavourite);
router.delete('/:boardingId', removeFavourite);

module.exports = router;