const Progress = require('../model/progress');

// SAVE HOW FAR THE USER HAS LISTENED
const saveProgress = async (req, res) => {
  try {
    const bookId = req.params.bookId;
    const { position } = req.body;

    if (position === undefined) {
      return res.status(400).json({ message: 'Please send the position' });
    }

    // look for an existing record for this user and book
    let progress = await Progress.findOne({
      user: req.user._id,
      book: bookId
    });

    if (progress) {
      // already there, so update it
      progress.position = position;
      await progress.save();
    } else {
      // not there yet, so create it
      progress = await Progress.create({
        user: req.user._id,
        book: bookId,
        position: position
      });
    }

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET WHERE THE USER STOPPED
const getProgress = async (req, res) => {
  try {
    const progress = await Progress.findOne({
      user: req.user._id,
      book: req.params.bookId
    });

    // if they never started this book, start from the beginning
    if (!progress) {
      return res.json({ position: 0 });
    }

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { saveProgress, getProgress };