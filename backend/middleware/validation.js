const { body, validationResult } = require('express-validator');

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Validation rules
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  return password && password.length >= 6;
};

const validateUserRegistration = [
  body('first_name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('First name is required and must be less than 100 characters')
    .escape(),
  
  body('last_name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Last name is required and must be less than 100 characters')
    .escape(),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  body('graduation_year')
    .isInt({ min: 1950, max: new Date().getFullYear() + 5 })
    .withMessage('Please provide a valid graduation year'),
  
  handleValidationErrors
];

const validateEvent = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Title is required and must be less than 255 characters')
    .escape(),
  
  body('description')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Description is required')
    .escape(),
  
  body('event_date')
    .isISO8601()
    .withMessage('Please provide a valid event date'),
  
  body('location')
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Location is required and must be less than 255 characters')
    .escape(),
  
  body('event_type')
    .isIn(['reunion', 'networking', 'workshop', 'seminar', 'conference', 'sports', 'other'])
    .withMessage('Please provide a valid event type'),
  
  handleValidationErrors
];

const validateNews = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Title is required and must be less than 255 characters')
    .escape(),
  
  body('content')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Content is required')
    .escape(),
  
  body('category')
    .isIn(['general', 'achievement', 'update', 'opportunity'])
    .withMessage('Please provide a valid category'),
  
  handleValidationErrors
];

const validateProfileUpdate = [
  body('first_name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('First name is required and must be less than 100 characters')
    .escape(),
  
  body('last_name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Last name is required and must be less than 100 characters')
    .escape(),
  
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Phone number must be less than 20 characters')
    .escape(),
  
  body('current_position')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Current position must be less than 255 characters')
    .escape(),
  
  body('company')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Company must be less than 255 characters')
    .escape(),
  
  handleValidationErrors
];

const validatePasswordChange = [
  body('current_password')
    .isLength({ min: 1 })
    .withMessage('Current password is required'),
  
  body('new_password')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
  
  body('confirm_password')
    .custom((value, { req }) => {
      if (value !== req.body.new_password) {
        throw new Error('Password confirmation does not match new password');
      }
      return true;
    }),
  
  handleValidationErrors
];

module.exports = {
  validateEmail,
  validatePassword,
  validateUserRegistration,
  validateEvent,
  validateNews,
  validateProfileUpdate,
  validatePasswordChange,
  handleValidationErrors
};