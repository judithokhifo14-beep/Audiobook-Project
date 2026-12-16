require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./model/User");

const fixEmails = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const users = await User.find();

  for (const user of users) {
    try {
      user.email = user.email.trim().toLowerCase();
      await user.save();
    } catch (err) {
      if (err.code !== 11000) throw err;
      console.log("Skipped dublicate: " + user.email);
    }
  }

  console.log("Emails fixed for " + users.length + " users");
  process.exit();
};

fixEmails();
