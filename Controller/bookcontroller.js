const fs = require('fs');
const cloudinary = require('../db/cloudinary');

const Book = require("../model/book");

// turns minutes into readable text, e.g. 90 becomes "1 hr 30 min"
// turns seconds into readable text, e.g. 5400 becomes "1 hr 30 min"
const makeDurationText = (seconds) => {
  if (!seconds) {
    return '';
  }

  const totalMinutes = Math.floor(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  if (hours === 0) {
    return mins + ' min';
  }

  return hours + ' hr ' + mins + ' min';
};

// GET ALL BOOKS (search, category filter and pages)
const getBooks = async (req, res) => {
  try {
    const { search, category } = req.query;

    // which page, and how many books per page
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }

    // count all matching books, then take only this page (newest first)
    const totalBooks = await Book.countDocuments(filter);
    const books = await Book.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const result = books.map((book) => {
      const item = book.toObject();
      item.durationText = makeDurationText(book.duration);
      return item;
    });

    res.json({
      books: result,
      page: page,
      totalPages: Math.ceil(totalBooks / limit),
      totalBooks: totalBooks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ONE BOOK
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const item = book.toObject();
    item.durationText = makeDurationText(book.duration);

    res.json(item);
  } catch (error) {
    res.status(404).json({ message: 'Book not found' });
  }
};

// ADD A NEW BOOK (any logged-in user)
const addBook = async (req, res) => {
  try {
    const { title, author, description, category } = req.body;

    if (!title || !author) {
      // remove the waiting file, since we are not using it
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ message: 'Title and author are required' });
    }

    let coverUrl = '';

    // if a cover image was sent, upload it to Cloudinary
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'audiobook/covers'
      });
      coverUrl = result.secure_url;

      // delete the waiting copy, we don't need it anymore
      fs.unlinkSync(req.file.path);
    }

    const book = await Book.create({
      title: title,
      author: author,
      description: description,
      category: category,
      coverUrl: coverUrl,
      uploadedBy: req.user._id
    });

    res.status(201).json(book);
  } catch (error) {
    console.error('addBook error:', error)
    // if something failed, clean up the waiting file
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getBooks, getBookById, addBook };