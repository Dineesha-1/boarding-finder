const Favourite = require('../models/Favourite');

// List the logged-in student's saved boardings
exports.getFavourites = async (req, res) => {
  try {
    const favs = await Favourite.find({ student: req.user.id })
      .populate('boarding')
      .sort({ createdAt: -1 });
    // Keep only boardings that still exist
    res.json(favs.filter((f) => f.boarding));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Save a boarding
exports.addFavourite = async (req, res) => {
  try {
    await Favourite.create({ student: req.user.id, boarding: req.params.boardingId });
    res.status(201).json({ message: 'Saved' });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Already saved' });
    res.status(400).json({ message: err.message });
  }
};

// Remove a saved boarding
exports.removeFavourite = async (req, res) => {
  try {
    await Favourite.findOneAndDelete({ student: req.user.id, boarding: req.params.boardingId });
    res.json({ message: 'Removed' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
};
