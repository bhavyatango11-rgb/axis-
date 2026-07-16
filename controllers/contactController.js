const { validationResult } = require('express-validator');
const Lead = require('../models/Lead');
const { sendLeadNotification, sendLeadConfirmation } = require('../utils/sendEmail');

exports.submit = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Please check the highlighted fields and try again.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }

  const { name, company, email, phone, requirement, propertyType, budget, preferredLocation, message } = req.body;

  const lead = await Lead.create({
    name,
    company: company || '',
    email,
    phone,
    requirement: requirement || '',
    propertyType: propertyType || '',
    budget: budget || '',
    preferredLocation: preferredLocation || '',
    message,
    status: 'New',
    source: req.body.source || 'Contact Form',
  });

  // Fire-and-forget: email delivery (and slow/unreachable SMTP servers) must never
  // block the response — the enquiry is already safely saved at this point.
  Promise.all([sendLeadNotification(lead), sendLeadConfirmation(lead)]).catch((err) => {
    console.error('[MAIL] Failed to send lead emails:', err.message);
  });

  return res.status(201).json({
    success: true,
    message: "Thank you! Your enquiry has been received. Our team will get back to you within 24 business hours.",
  });
};
