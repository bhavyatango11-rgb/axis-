require('dotenv').config();

/**
 * Central application configuration, sourced from environment variables.
 * Keeping this in one place avoids scattering `process.env` reads across the codebase.
 */
module.exports = {
  env: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: parseInt(process.env.PORT, 10) || 3000,
  siteUrl: (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  siteName: process.env.SITE_NAME || 'AXIS ESTATE',

  session: {
    secret: process.env.SESSION_SECRET || 'axis-estate-dev-secret-change-me',
  },

  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@axisestate.in',
    passwordHash: process.env.ADMIN_PASSWORD_HASH || '',
  },

  mail: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || '"AXIS ESTATE Website" <no-reply@axisestate.in>',
    to: process.env.MAIL_TO || 'eklavya@axisestate.in',
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
    contactMax: parseInt(process.env.CONTACT_RATE_LIMIT_MAX, 10) || 5,
  },

  cors: {
    allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000')
      .split(',')
      .map((o) => o.trim()),
  },

  company: {
    name: 'AXIS ESTATE',
    tagline: "Connecting India's Fastest Growing Brands with Premium Commercial Spaces.",
    email: 'eklavya@axisestate.in',
    phone: '+91-70061-XXXXX',
    address: {
      line1: 'Shop No. 71',
      line2: 'Janipur Colony',
      city: 'Jammu',
      state: 'Jammu and Kashmir',
      zip: '180007',
      country: 'India',
    },
    hours: 'Monday – Saturday, 10:00 AM – 7:00 PM',
    social: {
      instagram: 'https://instagram.com/axisestate',
      linkedin: 'https://linkedin.com/company/axisestate',
      facebook: 'https://facebook.com/axisestate',
      twitter: 'https://twitter.com/axisestate',
    },
    geo: {
      lat: 32.7266,
      lng: 74.8570,
    },
  },
};
