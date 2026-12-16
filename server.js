require("dotenv").config();
const express = require("express");

const cors = require("cors");

const connectDB = require("./db/config");

const app = express();

app.set('trust proxy', 1);

connectDB();

app.use(cors());

app.use(express.json());

app.use(express.static("public"));

app.use('/reports', require('./routes/reportRoutes'));

app.get("/", (req, res) => {
  res.send("Audiobook API is running");
});
app.use("/auth", require("./routes/authRoutes"));

app.use("/books", require("./routes/bookroutes"));

app.use("/favourites", require("./routes/favoriteRoutes"));

app.use("/progress", require("./routes/progressRoutes"));

// if anything above fails (like a wrong file type), reply with a clear message
app.use((err, req, res, next) => {
  res.status(400).json({ message: err.message });
});

app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
