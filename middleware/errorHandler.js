const config = require('../config');

/** 404 handler — mounted after all routes. */
function notFound(req, res) {
  res.status(404);
  if (req.originalUrl.startsWith('/admin')) {
    return res.render('admin/404', { layout: 'admin/layout', title: 'Not Found' });
  }
  return res.render('404', {
    meta: {
      title: `Page Not Found | ${config.siteName}`,
      description: 'The page you are looking for could not be found.',
      canonical: `${config.siteUrl}${req.originalUrl}`,
      noindex: true,
    },
  });
}

/** Centralized error handler — mounted last. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || 500;

  if (config.env !== 'test') {
    console.error(`[ERROR] ${req.method} ${req.originalUrl} —`, err.message);
    if (!config.isProd) console.error(err.stack);
  }

  if (req.originalUrl.startsWith('/api') || req.xhr) {
    return res.status(status).json({
      success: false,
      message: config.isProd && status === 500 ? 'Something went wrong. Please try again.' : err.message,
    });
  }

  res.status(status);
  if (req.originalUrl.startsWith('/admin')) {
    return res.render('admin/500', { layout: 'admin/layout', title: 'Error', error: err });
  }
  return res.render('500', {
    meta: {
      title: `Something Went Wrong | ${config.siteName}`,
      description: 'An unexpected error occurred.',
      canonical: `${config.siteUrl}${req.originalUrl}`,
      noindex: true,
    },
  });
}

module.exports = { notFound, errorHandler };
