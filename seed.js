require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./model/book');
const Chapter = require('./model/chapter');

const books = [
  {
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    description: 'A classic story of love, family and first impressions.',
    coverUrl: 'https://example.com/covers/pride.jpg',
    category: 'Fiction',
    chapters: [
      { title: 'Chapter 1', duration: 1800, audioUrl: 'https://example.com/audio/pride-1.mp3' },
      { title: 'Chapter 2', duration: 2100, audioUrl: 'https://example.com/audio/pride-2.mp3' }
    ]
  },
  {
    title: 'The Adventures of Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    description: 'Twelve short mysteries solved by the famous detective.',
    coverUrl: 'https://example.com/covers/sherlock.jpg',
    category: 'Mystery',
    chapters: [
      { title: 'Chapter 1', duration: 1500, audioUrl: 'https://example.com/audio/sherlock-1.mp3' },
      { title: 'Chapter 2', duration: 1700, audioUrl: 'https://example.com/audio/sherlock-2.mp3' }
    ]
  },
  {
    title: 'Frankenstein',
    author: 'Mary Shelley',
    description: 'A scientist creates life and faces the terrible results.',
    coverUrl: 'https://example.com/covers/frankenstein.jpg',
    category: 'Horror',
    chapters: [
      { title: 'Chapter 1', duration: 1400, audioUrl: 'https://example.com/audio/frankenstein-1.mp3' },
      { title: 'Chapter 2', duration: 1600, audioUrl: 'https://example.com/audio/frankenstein-2.mp3' }
    ]
  },
  {
    title: 'The Art of War',
    author: 'Sun Tzu',
    description: 'Ancient lessons on strategy and leadership.',
    coverUrl: 'https://example.com/covers/artofwar.jpg',
    category: 'Philosophy',
    chapters: [
      { title: 'Chapter 1', duration: 900, audioUrl: 'https://example.com/audio/artofwar-1.mp3' },
      { title: 'Chapter 2', duration: 1100, audioUrl: 'https://example.com/audio/artofwar-2.mp3' }
    ]
  }
];

const addSampleBooks = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // clear old data so we don't get duplicates
    await Chapter.deleteMany();
    await Book.deleteMany();

    for (const item of books) {
      // add up the chapter lengths to get the book's total duration
      let total = 0;
      for (const chapter of item.chapters) {
        total = total + chapter.duration;
      }

      const book = await Book.create({
        title: item.title,
        author: item.author,
        description: item.description,
        coverUrl: item.coverUrl,
        category: item.category,
        duration: total
      });

      // save each chapter, numbering them 1, 2, 3...
      let order = 1;
      for (const chapter of item.chapters) {
        await Chapter.create({
          book: book._id,
          title: chapter.title,
          order: order,
          duration: chapter.duration,
          audioUrl: chapter.audioUrl
        });
        order = order + 1;
      }
    }

    console.log('Sample books and chapters added');
    process.exit();
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};

addSampleBooks();