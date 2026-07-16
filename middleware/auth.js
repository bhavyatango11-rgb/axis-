/**
 * Guards admin routes: requires an authenticated session (see controllers/authController.js).
 */
function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return next();
  }
  req.session.returnTo = req.originalUrl;
  req.flash('error', 'Please sign in to continue.');
  return res.redirect('/admin/login');
}

/**
 * Redirects an already-authenticated admin away from the login page.
 */
function redirectIfAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return res.redirect('/admin/dashboard');
  }
  return next();
}

module.exports = { requireAdmin, redirectIfAdmin };
