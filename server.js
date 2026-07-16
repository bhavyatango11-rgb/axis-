const path = require('path');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const cors = require('cors');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const flash = require('connect-flash');
const expressLayouts = require('express-ejs-layouts');

const config = require('./config');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');

const app = express();

// Render sits behind a proxy; this makes secure cookies and rate-limiting IPs work correctly.
app.set('trust proxy', 1);

// ---------- View Engine ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// ---------- Security & Core Middleware ----------
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
        frameSrc: ["'self'", 'https://maps.google.com', 'https://www.google.com'],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(compression());
app.use(morgan(config.isProd ? 'combined' : 'dev'));
app.use(
  cors({
    origin: config.cors.allowedOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ---------- Sessions & Flash (admin auth) ----------
app.use(
  session({
    store: new FileStore({ path: path.join(__dirname, 'sessions'), logFn: () => {} }),
    secret: config.session.secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: config.isProd,
      sameSite: 'lax',
      maxAge: 8 * 60 * 60 * 1000, // 8 hours
    },
  })
);
app.use(flash());

// ---------- Static Assets ----------
app.use(
  express.static(path.join(__dirname, 'public'), {
    maxAge: config.isProd ? '30d' : 0,
    etag: true,
  })
);
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: config.isProd ? '30d' : 0 }));

// ---------- Global View Locals ----------
app.use((req, res, next) => {
  res.locals.req = req;
  res.locals.currentPath = req.path;
  res.locals.siteConfig = config;
  res.locals.navServices = require('./data/services.json');
  res.locals.navIndustries = require('./data/industries.json');
  next();
});

// ---------- Rate Limiting (general backstop) ----------
app.use(generalLimiter);

// ---------- Routes ----------
app.use('/', routes);

// ---------- Error Handling ----------
app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`\n  AXIS ESTATE server running at ${config.siteUrl} (${config.env})\n`);
});

module.exports = app;
