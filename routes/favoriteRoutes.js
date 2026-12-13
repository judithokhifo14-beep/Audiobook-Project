const express = require("express");
const router = express.Router();
const {
  addFavourite,
  removeFavourite,
  getFavourites,
} = require("../Controllers/favoriteController");
const protect = require("../middleware/authMiddleware");

// every route below needs the user to be logged in
router.use(protect);

router.get("/", getFavourites);
router.post("/:bookId", addFavourite);
router.delete("/:bookId", removeFavourite);

module.exports = router;
