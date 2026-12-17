const Book = require('../model/book');
const Chapter = require('../model/chapter');
const Progress = require('../model/progress');
const Report = require('../model/Report');
const User = require('../model/user');
const deleteFile = require('./deleteFiles');

// removes a book, its files, and everything that points to it
async function removeBook(book) {
  const chapters = await Chapter.find({ book: book._id });
  for (const chapter of chapters) {
    await deleteFile(chapter.audioPublicId, 'video');
  }
  await deleteFile(book.coverPublicId, 'image');

  await Chapter.deleteMany({ book: book._id });
  await Progress.deleteMany({ book: book._id });
  await Report.deleteMany({ book: book._id });
  await User.updateMany({}, { $pull: { favourites: book._id } });
  await Book.deleteOne({ _id: book._id });
}

module.exports = removeBook;