const User = require("../model/user");
const Book = require("../model/book");

// ADD A BOOK TO FAVOURITES
const addFavourite = async (req, res) => {
  try {
    const bookId = req.params.bookId;

    // make sure the book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // $addToSet adds the book only if it is not already in the list
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { favourites: bookId }
    });

    res.json({ message: 'Added to favourites' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// REMOVE A BOOK FROM FAVOURITES
const removeFavourite = async (req, res) => {
  try {
    const bookId = req.params.bookId;

    // $pull takes the book out of the list
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { favourites: bookId }
    });

    res.json({ message: 'Removed from favourites' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// SEE ALL MY FAVOURITES
const getFavourites = async (req, res) => {
  try {
    // populate swaps the saved ids for the full book details
    const user = await User.findById(req.user._id).populate('favourites');

    res.json(user.favourites);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addFavourite, removeFavourite, getFavourites };