require('dotenv').config();
const express = require('express');
const connectDB = require('./db/config');

const app = express();

connectDB();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Audiobook API is running' });
});

app.use('/auth', require('./routes/route'));

app.use('/books', require('./routes/bookroutes'));

app.use('/favourites', require('./routes/favoriteRoutes'));

app.use('/progress', require('./routes/progressRoutes'));

// if anything above fails (like a wrong file type), reply with a clear message
app.use((err, req, res, next) => {
  res.status(400).json({ message: err.message });
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));