const fs = require('fs');
const Book = require('../model/book');
const Chapter = require('../model/chapter');
const cloudinary = require('../db/cloudinary');

// deletes the waiting copy of an uploaded file, if there is one
const removeTempFile = (req) => {
  if (req.file && fs.existsSync(req.file.path)) {
    fs.unlinkSync(req.file.path);
  }
};

// ADD A CHAPTER TO A BOOK
const addChapter = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      removeTempFile(req);
      return res.status(404).json({ message: 'Book not found' });
    }

    // only the person who added the book (or an admin) can add chapters
    const isOwner =
      book.uploadedBy && book.uploadedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      removeTempFile(req);
      return res.status(403).json({ message: 'This is not your book' });
    }

    const { title, order, duration } = req.body;

    if (!title || !order || !duration) {
      removeTempFile(req);
      return res
        .status(400)
        .json({ message: 'Title, order and duration are required' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please send an audio file' });
    }

    // upload the audio to Cloudinary (it calls audio "video")
    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: 'video',
      folder: 'audiobook/audio'
    });

    const chapter = await Chapter.create({
      book: book._id,
      title: title,
      order: Number(order),
      duration: Number(duration),
      audioUrl: result.secure_url
    });

    // add this chapter's length to the book's total
    book.duration = book.duration + Number(duration);
    await book.save();

    removeTempFile(req);

    res.status(201).json(chapter);
  } catch (error) {
    removeTempFile(req);
    res.status(500).json({ message: error.message });
  }
};

// LIST A BOOK'S CHAPTERS, IN ORDER
const getChapters = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // sort by order: 1 means smallest first (1, 2, 3...)
    const chapters = await Chapter.find({ book: book._id }).sort({ order: 1 });

    res.json(chapters);
  } catch (error) {
    res.status(404).json({ message: 'Book not found' });
  }
};

module.exports = { addChapter, getChapters };