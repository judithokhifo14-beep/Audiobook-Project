const Progress = require('../model/progress');
const Chapter = require('../model/chapter');

// SAVE HOW FAR THE USER HAS LISTENED
const saveProgress = async (req, res) => {
  try {
    const bookId = req.params.bookId;
    const { chapterId, position } = req.body;

    if (!chapterId || position === undefined) {
      return res
        .status(400)
        .json({ message: 'Please send chapterId and position' });
    }

    // make sure this chapter really belongs to this book
    const chapter = await Chapter.findOne({ _id: chapterId, book: bookId });

    if (!chapter) {
      return res
        .status(404)
        .json({ message: 'Chapter not found in this book' });
    }

    // look for an existing record for this user and book
    let progress = await Progress.findOne({
      user: req.user._id,
      book: bookId
    });

    if (progress) {
      // already there, so update it
      progress.chapter = chapterId;
      progress.position = position;
      await progress.save();
    } else {
      // not there yet, so create it
      progress = await Progress.create({
        user: req.user._id,
        book: bookId,
        chapter: chapterId,
        position: position
      });
    }

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET WHERE THE USER STOPPED IN ONE BOOK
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

// CONTINUE LISTENING: THE BOOKS THE USER STARTED RECENTLY
const getContinueListening = async (req, res) => {
  try {
    const list = await Progress.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .limit(10)
      .populate('book', 'title author coverUrl category duration')
      .populate('chapter', 'title order duration');

    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { saveProgress, getProgress, getContinueListening };