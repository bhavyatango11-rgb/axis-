const rateLimit = require('express-rate-limit');
const config = require('../config');

/**
 * General API/site-wide limiter — generous, mostly a backstop against abuse.
 */
const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

/**
 * Stricter limiter for the contact form to blunt spam/bot submission floods.
 */
const contactLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.contactMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many enquiries submitted. Please try again in a while.' },
});

/**
 * Tight limiter for the admin login endpoint to slow brute-force attempts.
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please try again in 15 minutes.' },
});

module.exports = { generalLimiter, contactLimiter, loginLimiter };
