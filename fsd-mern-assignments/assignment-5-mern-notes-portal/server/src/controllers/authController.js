const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/token');

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: 'Name, email and password are required' });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ message: 'Password must be at least 6 characters' });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    return res
      .status(409)
      .json({ message: 'An account with this email already exists' });
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password
  });

  return res.status(201).json({
    token: signToken(user._id),
    user
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: 'Email and password are required' });
  }

  const user = await User.findOne({
    email: String(email).toLowerCase().trim()
  }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  return res.json({
    token: signToken(user._id),
    user
  });
});

const getMe = asyncHandler(async (req, res) => {
  return res.json({ user: req.user });
});

module.exports = { register, login, getMe };
