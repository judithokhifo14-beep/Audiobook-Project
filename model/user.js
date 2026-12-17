const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' },
  favourites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
  resetCodeHash: { type: String, default: null },
  resetCodeExpires: { type: Date, default: null },
  resetAttempts: { type: Number, default: 0 }
});

module.exports = mongoose.model('User', userSchema);