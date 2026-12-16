const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toPublicProfile(),
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const existingEmailOwner = await User.findOne({
    email: normalizedEmail,
    _id: { $ne: req.user._id },
  });

  if (existingEmailOwner) {
    throw new ApiError(409, 'This email is already associated with another account.');
  }

  req.user.name = name.trim();
  req.user.email = normalizedEmail;
  await req.user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: req.user.toPublicProfile(),
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  const matchesCurrent = await user.comparePassword(currentPassword);
  if (!matchesCurrent) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
