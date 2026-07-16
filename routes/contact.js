const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { contactValidation } = require('../middleware/validators');
const { contactLimiter } = require('../middleware/rateLimiter');
const asyncHandler = require('../utils/asyncHandler');

router.post('/contact', contactLimiter, contactValidation, asyncHandler(contactController.submit));

module.exports = router;
