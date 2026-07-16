const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const config = require('../config');

exports.getLogin = (req, res) => {
  res.render('admin/login', {
    layout: 'admin/auth-layout',
    title: 'Admin Login',
    error: req.flash('error'),
  });
};

exports.postLogin = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array()[0].msg);
    return res.redirect('/admin/login');
  }

  const { email, password } = req.body;

  const emailMatches = email.toLowerCase().trim() === config.admin.email.toLowerCase().trim();
  let passwordMatches = false;

  if (config.admin.passwordHash) {
    passwordMatches = await bcrypt.compare(password, config.admin.passwordHash);
  }

  if (!emailMatches || !passwordMatches) {
    req.flash('error', 'Invalid email or password.');
    return res.redirect('/admin/login');
  }

  req.session.isAdmin = true;
  req.session.adminEmail = email;

  const returnTo = req.session.returnTo || '/admin/dashboard';
  delete req.session.returnTo;
  return res.redirect(returnTo);
};

exports.postLogout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/admin/login');
  });
};
