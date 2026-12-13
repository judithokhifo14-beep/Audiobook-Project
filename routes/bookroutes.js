const express = require('express');
const router = express.Router();
const { getBooks, getBookById, addBook } = require('../Controller/bookcontroller');
const { addChapter, getChapters } = require('../Controller/chapterControllers');
const protect = require('../middleware/authMiddleware');
const uploadImage = require('../middleware/uploadImage');
const uploadAudio = require('../middleware/uploadAudio');

router.get('/', getBooks);
router.get('/:id', getBookById);

// any logged-in user can add a book
router.post('/', protect, uploadImage.single('cover'), addBook);

// chapters
router.get('/:id/chapters', getChapters);
router.post('/:id/chapters', protect, uploadAudio.single('audio'), addChapter);

module.exports = router;