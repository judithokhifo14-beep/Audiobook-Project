const express = require("express");
const router = express.Router();
const { reportBook } = require('../Controllers/reportController');
const {
  getBooks,
  getBookById,
  addBook,
  getMyBooks,
  updateBook,
  deleteBook,
  getCategories,
} = require("../Controllers/bookcontroller");
const {
  addChapter,
  getChapters,
  deleteChapter,
} = require("../Controllers/chapterControllers");
const protect = require("../middleware/authMiddleware");
const uploadImage = require("../middleware/uploadImage");
const uploadAudio = require("../middleware/uploadAudio");

router.get("/", getBooks);

router.get('/', getBooks);
router.get('/categories', getCategories);
router.get('/mine', protect, getMyBooks);
router.get('/:id', getBookById);

// "mine" must come BEFORE "/:id", or the server would treat "mine" as a book id
router.get("/mine", protect, getMyBooks);

router.get("/:id", getBookById);
router.post("/", protect, uploadImage.single("cover"), addBook);
router.put("/:id", protect, updateBook);
router.delete("/:id", protect, deleteBook);

// chapters
router.get("/:id/chapters", getChapters);
router.post("/:id/chapters", protect, uploadAudio.single("audio"), addChapter);
router.delete("/:id/chapters/:chapterId", protect, deleteChapter);

router.post('/:id/report', protect, reportBook);

module.exports = router;
