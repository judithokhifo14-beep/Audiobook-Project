const fs = require('fs');
const cloudinary = require('../db/cloudinary');
const Chapter = require('../model/chapter');
const Progress = require('../model/progress');
const User = require('../model/user');
const Book = require("../model/book");
const Report = require('../model/Report');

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

   if (search) {
  // treat special characters typed by the user as plain letters
  const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  filter.$or = [
    { title: { $regex: safeSearch, $options: 'i' } },
    { author: { $regex: safeSearch, $options: 'i' } },
    { category: { $regex: safeSearch, $options: 'i' } }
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

// GET THE BOOKS I ADDED
const getMyBooks = async (req, res) => {
  try {
    const books = await Book.find({ uploadedBy: req.user._id }).sort({
      createdAt: -1
    });

    const result = books.map((book) => {
      const item = book.toObject();
      item.durationText = makeDurationText(book.duration);
      return item;
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// EDIT MY BOOK
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // only the person who added the book can edit it
    const isOwner =
      book.uploadedBy && book.uploadedBy.toString() === req.user._id.toString();

    if (!isOwner) {
      return res.status(403).json({ message: 'This is not your book' });
    }

    const { title, author, description, category } = req.body;

    // change only the fields that were sent
    if (title !== undefined) book.title = title;
    if (author !== undefined) book.author = author;
    if (description !== undefined) book.description = description;
    if (category !== undefined) book.category = category;

    await book.save();

    res.json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE A BOOK (the owner or an admin)
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const isOwner =
      book.uploadedBy && book.uploadedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'This is not your book' });
    }
  await Chapter.deleteMany({ book: book._id });
await Progress.deleteMany({ book: book._id });
await User.updateMany({}, { $pull: { favourites: book._id } });
await Report.deleteMany({ book: book._id });

    // clean up everything that belonged to this book
    await Chapter.deleteMany({ book: book._id });
    await Progress.deleteMany({ book: book._id });
    await User.updateMany({}, { $pull: { favourites: book._id } });

    await book.deleteOne();

    res.json({ message: 'Book deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET THE LIST OF CATEGORIES IN USE
const getCategories = async (req, res) => {
  try {
    // distinct gives each category once
    const categories = await Book.distinct('category');

    // remove empty ones and sort A to Z
    const list = categories.filter(function (name) {
        return name;
      })
      .sort();

    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBooks,
  getBookById,
  addBook,
  getMyBooks,
  updateBook,
  deleteBook,
  getCategories
};