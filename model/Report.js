const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);