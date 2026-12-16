const User = require('../models/User');
const RevokedToken = require('../models/RevokedToken');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken, hashToken } = require('../utils/token');

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
  });

  const token = signAccessToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: user.toPublicProfile(),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const passwordValid = await user.comparePassword(password);
  if (!passwordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signAccessToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: user.toPublicProfile(),
  });
});

const logout = asyncHandler(async (req, res) => {
  const expiresAt = req.tokenPayload?.exp
    ? new Date(req.tokenPayload.exp * 1000)
    : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RevokedToken.updateOne(
    { tokenHash: hashToken(req.token) },
    { $setOnInsert: { tokenHash: hashToken(req.token), expiresAt } },
    { upsert: true }
  );

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toPublicProfile(),
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
};
