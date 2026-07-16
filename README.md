# AXIS ESTATE

Premium commercial real estate advisory website for **AXIS ESTATE**, connecting D2C brands, retail chains, restaurants, franchises and national brands with commercial properties for leasing and expansion across Jammu & Kashmir.

Built with Node.js, Express, EJS, Tailwind CSS, GSAP and Swiper — server-rendered for strong SEO, with a full admin dashboard for managing content and leads.

---

## Features

- **12 public pages**: Home, About, Services, Industries, Properties (with filter/sort), Property Detail, Why Choose Us, Process, Testimonials, FAQ, Blog (with search/pagination), Blog Detail, Contact
- **Admin dashboard** with session-based auth: manage Properties, Blog Posts, Testimonials, FAQs, Leads and homepage statistics, with image uploads
- **Contact form** with server + client validation, a honeypot field, rate limiting, and Nodemailer email notifications (lead confirmation + internal notification)
- **SEO**: unique meta titles/descriptions per page, canonical URLs, Open Graph + Twitter Card tags, JSON-LD structured data (Organization, Product, Article, FAQPage, BreadcrumbList), dynamic `sitemap.xml` and `robots.txt`
- **Security**: Helmet with a strict CSP, rate limiting (general + contact form + admin login), express-validator input validation, sanitize-html on rich content, bcrypt-hashed admin password, HttpOnly session cookies
- **Performance**: gzip compression, long-lived cache headers on static assets in production, self-hosted vendor JS/CSS (no third-party CDN calls at runtime), lazy-loaded images, minified Tailwind build
- **UI**: sticky navbar with mega menus for Services/Industries, mobile nav, scroll progress bar, back-to-top button, loading screen, GSAP entrance + scroll-reveal animations, Swiper testimonial slider, animated stat counters, accessible FAQ accordion

---

## Tech Stack

| Layer      | Tools |
|------------|-------|
| Frontend   | HTML5, Tailwind CSS, vanilla JS (ES6+), GSAP + ScrollTrigger, Swiper.js, Lucide Icons |
| Backend    | Node.js, Express.js, EJS + express-ejs-layouts |
| Data       | File-backed JSON "database" (`/data`) — no external DB required |
| Email      | Nodemailer |
| Security   | Helmet, express-rate-limit, express-validator, sanitize-html, bcryptjs, express-session |
| Uploads    | Multer |

---

## Project Structure

```
axis-estate/
├── server.js                # App entrypoint — middleware & route wiring
├── config/                  # Environment-driven app configuration
├── routes/                  # Express routers (public pages, properties, blog, contact, admin, SEO)
├── controllers/             # Route handlers / business logic
├── middleware/               # auth, rate limiting, validation, upload, error handling
├── models/                  # Thin wrappers around the JSON data collections
├── utils/                   # jsonDb, jsonStore, mailer, SEO helpers, slugify, seed/hash scripts
├── data/                    # JSON "database": properties, blogs, testimonials, faqs, leads, stats
├── views/                   # EJS templates (layout, partials, pages, admin/*)
├── public/                  # Compiled CSS, client JS, images, self-hosted vendor libs
├── uploads/                 # Admin-uploaded images (properties/blogs/testimonials)
├── scripts/                 # copy-vendor.js, generate-placeholders.js (run on postinstall)
├── .env.example
└── README.md
```

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

This also runs `postinstall`, which:
- copies the GSAP / Swiper / Lucide browser builds from `node_modules` into `public/vendor` (self-hosted, no CDN dependency)
- generates the placeholder SVG imagery used by the seed data into `public/images`
- builds the Tailwind CSS bundle into `public/css/style.css`

### 2. Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env`:

- `SESSION_SECRET` — set a long random string
- `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` — see below for generating the hash
- `SMTP_*` — your email provider's SMTP credentials (leave blank in development to log emails to the console instead of sending them)

Generate an admin password hash:

```bash
node utils/generateAdminHash.js "yourStrongPassword"
```

Copy the printed `ADMIN_PASSWORD_HASH` value into `.env`.

### 3. Run the app

```bash
npm run dev     # development, with nodemon auto-restart
npm start       # production
```

Visit `http://localhost:3000`. The admin dashboard is at `http://localhost:3000/admin/login`.

If you change `public/css/input.css`, rebuild Tailwind with `npm run build:css`, or run `npm run watch:css` while developing.

---

## Data Storage

This project intentionally avoids a database server for easy setup and review — content lives in JSON files under `/data`, written through a small file-backed collection helper (`utils/jsonDb.js`) that serializes writes to avoid corruption. This is sufficient for a marketing site's content and lead volume. To move to a real database (e.g. MongoDB/Postgres) later, swap the model files in `/models` for equivalent ORM/driver calls — controllers only depend on the model methods (`all`, `findById`, `find`, `create`, `update`, `delete`), not the storage mechanism.

---

## Admin Dashboard

- **Properties** — full CRUD, image upload, featured toggle (controls homepage visibility), SEO title/description per listing
- **Blog Posts** — full CRUD, image upload, publish/draft toggle, SEO title/description per post
- **Testimonials** — full CRUD, photo upload, featured toggle
- **FAQs** — full CRUD, category + display order
- **Leads** — view all contact form submissions, update status (New → Contacted → Site Visit → Negotiation → Closed/Lost), delete
- **Settings** — edit the homepage statistics (commercial spaces, business categories, brands served, etc.)

Admin routes are protected by a session-based auth guard (`middleware/auth.js`) and a dedicated login rate limiter.

---

## SEO Notes

- `GET /sitemap.xml` — generated dynamically from static pages + all properties + all published blog posts
- `GET /robots.txt` — disallows `/admin` and `/api`, references the sitemap
- Every page renders unique `<title>`, meta description, canonical URL, Open Graph and Twitter Card tags via `utils/seo.js`
- Structured data: `RealEstateAgent` (site-wide), `Product` (property pages), `Article` (blog posts), `FAQPage` (FAQ page), `BreadcrumbList` (most inner pages)

---

## Security Notes

- Helmet sets a strict Content-Security-Policy (self-hosted scripts/styles only, Google Fonts + Google Maps embed allow-listed)
- `express-rate-limit` on all routes generally, with stricter limits on the contact form and admin login
- Contact form: server-side validation via `express-validator`, honeypot field (`website`), input escaping
- Admin blog content is passed through `sanitize-html` before storage
- Admin password is bcrypt-hashed and never stored in plaintext; sessions are HttpOnly + SameSite=Lax and file-backed (survive restarts) rather than in-memory
- File uploads are restricted to image MIME types with a 5MB size cap

---

## License

Proprietary — all rights reserved by AXIS ESTATE.
