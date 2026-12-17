const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    title: { type: String, required: true },
    order: { type: Number, required: true },
    duration: { type: Number, default: 0 },
    audioUrl: { type: String, required: true },
    audioPublicId: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Chapter', chapterSchema);