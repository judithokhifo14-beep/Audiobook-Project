const Report = require('../model/Report');
const Book = require('../model/book');

// REPORT A BOOK (any logged-in user)
const reportBook = async (req, res) => {
  try {
    const reason = (req.body.reason || '').trim();

    if (reason.length < 3) {
      return res
        .status(400)
        .json({ message: 'Please tell us why you are reporting this book' });
    }

    if (reason.length > 300) {
      return res
        .status(400)
        .json({ message: 'The reason must be 300 characters or less' });
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // one report per person per book
    const already = await Report.findOne({
      book: book._id,
      user: req.user._id
    });
    if (already) {
      return res
        .status(400)
        .json({ message: 'You have already reported this book' });
    }

    await Report.create({
      book: book._id,
      user: req.user._id,
      reason: reason
    });

    res.status(201).json({ message: 'Report received' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// SEE ALL REPORTS (admins only), newest first
const getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .sort({ createdAt: -1 })
      .populate('book', 'title author coverUrl uploadedBy')
      .populate('user', 'name email');

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DISMISS A REPORT (admins only)
const dismissReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    await report.deleteOne();

    res.json({ message: 'Report dismissed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { reportBook, getReports, dismissReport };