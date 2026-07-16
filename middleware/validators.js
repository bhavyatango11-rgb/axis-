const { body, validationResult } = require('express-validator');

/** Runs after a validation chain; short-circuits with a 400 JSON response on failure. */
function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Please check the highlighted fields and try again.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
}

const contactValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).escape(),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Enter a valid email').normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[+0-9\s()-]{7,20}$/)
    .withMessage('Enter a valid phone number'),
  body('company').optional({ checkFalsy: true }).trim().isLength({ max: 150 }).escape(),
  body('propertyType').optional({ checkFalsy: true }).trim().isLength({ max: 100 }).escape(),
  body('budget').optional({ checkFalsy: true }).trim().isLength({ max: 100 }).escape(),
  body('preferredLocation').optional({ checkFalsy: true }).trim().isLength({ max: 150 }).escape(),
  body('requirement').optional({ checkFalsy: true }).trim().isLength({ max: 300 }).escape(),
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 2000 }).escape(),
  // Honeypot field — must stay empty. Real users never see or fill it.
  body('website').optional({ checkFalsy: true }).custom((value) => {
    if (value) throw new Error('Spam detected');
    return true;
  }),
];

const loginValidation = [
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Enter a valid email').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const propertyValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('purpose').trim().notEmpty().withMessage('Purpose is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('area').trim().notEmpty().withMessage('Area is required').isNumeric().withMessage('Area must be a number'),
  body('price').trim().notEmpty().withMessage('Price is required').isNumeric().withMessage('Price must be a number'),
  body('description').trim().notEmpty().withMessage('Description is required'),
];

const blogValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('excerpt').trim().notEmpty().withMessage('Excerpt is required'),
  body('content').trim().notEmpty().withMessage('Content is required'),
];

module.exports = {
  handleValidation,
  contactValidation,
  loginValidation,
  propertyValidation,
  blogValidation,
};
