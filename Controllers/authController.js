const User = require('../model/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// makes the ticket (token) for a user
const makeToken = (id) => {
  return jwt.sign({ id: id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const crypto = require('crypto');
const Book = require('../model/book');
const Progress = require('../model/progress');
const Report = require('../model/Report');
const removeBook = require('../utils/removeBook');
const sendEmail = require('../utils/sendEmails');

// REGISTER
const register = async (req, res) => {
  try {
    const { name, password } = req.body;

    // remove spaces and use small letters, so Ada@Test.com and ada@test.com are the same
    const email = (req.body.email || '').trim().toLowerCase();

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill in all fields' });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 8 characters' });
    }

    // check if email is already used
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // scramble the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name,
      email: email,
      password: hashedPassword
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: makeToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { password } = req.body;
    const email = (req.body.email || '').trim().toLowerCase();

    if (!email || !password) {
      return res.status(400).json({ message: 'Wrong email or password' });
    }

    // find the user by email
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(400).json({ message: 'Wrong email or password' });
    }

    // compare the typed password with the scrambled one
    const passwordIsCorrect = await bcrypt.compare(password, user.password);
    if (!passwordIsCorrect) {
      return res.status(400).json({ message: 'Wrong email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: makeToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE MY ACCOUNT (the user must type their password)
const deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res
        .status(400)
        .json({ message: 'Please enter your password to delete your account' });
    }

    // req.user has no password in it, so we load the full user
    const user = await User.findById(req.user._id);

    const passwordIsCorrect = await bcrypt.compare(password, user.password);
    if (!passwordIsCorrect) {
      return res.status(400).json({ message: 'Wrong password' });
    }

    // remove every book this user added, with all that belongs to it
    const books = await Book.find({ uploadedBy: user._id });
    for (const book of books) {
      await removeBook(book);
    }

    // remove their own progress and reports, then the account itself
    await Progress.deleteMany({ user: user._id });
    await Report.deleteMany({ user: user._id });
    await user.deleteOne();

    res.json({ message: 'Your account has been deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// FORGOT PASSWORD: email a 6-digit code
const forgotPassword = async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();

    if (!email) {
      return res.status(400).json({ message: 'Please enter your email' });
    }

    // the same reply every time, so nobody can find out which emails have accounts
    const reply = {
      message: 'If an account with that email exists, we have sent a code to it.'
    };

    const user = await User.findOne({ email: email });
    if (!user) {
      return res.json(reply);
    }

    // if a code was sent less than a minute ago, do not send another
    if (
      user.resetCodeExpires &&
      user.resetCodeExpires.getTime() - Date.now() > 14 * 60 * 1000
    ) {
      return res.json(reply);
    }

    // make a random 6-digit code, and save it scrambled, like a password
    const code = String(crypto.randomInt(100000, 1000000));
    user.resetCodeHash = await bcrypt.hash(code, 10);
    user.resetCodeExpires = new Date(Date.now() + 15 * 60 * 1000);
    user.resetAttempts = 0;
    await user.save();

    await sendEmail(
      user.email,
      'Your password reset code',
      'Your code is ' +
        code +
        '. It works for 15 minutes. If you did not ask for it, you can ignore this email.'
    );

    res.json(reply);
  } catch (error) {
    console.log(error.message);
    res
      .status(500)
      .json({ message: 'We could not send the email. Please try again later.' });
  }
};

// RESET PASSWORD: check the code and save the new password
const resetPassword = async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const { code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({ message: 'Please fill in all fields' });
    }

    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 8 characters' });
    }

    const wrong = { message: 'The code is wrong or has expired' };

    const user = await User.findOne({ email: email });

    // no account, no code, an old code, or too many wrong tries
    if (
      !user ||
      !user.resetCodeHash ||
      user.resetCodeExpires < new Date() ||
      user.resetAttempts >= 5
    ) {
      return res.status(400).json(wrong);
    }

    const codeIsCorrect = await bcrypt.compare(String(code), user.resetCodeHash);
    if (!codeIsCorrect) {
      user.resetAttempts = user.resetAttempts + 1;
      await user.save();
      return res.status(400).json(wrong);
    }

    // the code is right: save the new password and use up the code
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetCodeHash = null;
    user.resetCodeExpires = null;
    user.resetAttempts = 0;
    await user.save();

    res.json({ message: 'Password changed. You can now log in.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  register,
  login,
  deleteAccount,
  forgotPassword,
  resetPassword
};