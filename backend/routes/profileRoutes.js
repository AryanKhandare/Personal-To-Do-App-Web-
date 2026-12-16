const express = require('express');
const { body } = require('express-validator');
const profileController = require('../controllers/profileController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const updateProfileValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.'),
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required.'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required.')
    .isLength({ min: 6, max: 128 })
    .withMessage('New password must be at least 6 characters.'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Confirm new password is required.')
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage('New passwords do not match.'),
];

router.use(requireAuth);

router.get('/', profileController.getProfile);
router.put('/', updateProfileValidation, validateRequest, profileController.updateProfile);
router.put(
  '/password',
  changePasswordValidation,
  validateRequest,
  profileController.changePassword
);

module.exports = router;
