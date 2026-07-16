/**
 * Generates premium, abstract gradient-based SVG placeholder images so the site
 * ships with a polished visual identity without depending on external stock photos.
 * Run once during setup: node scripts/generate-placeholders.js
 */
const fs = require('fs');
const path = require('path');

const IMAGES_DIR = path.join(__dirname, '..', 'public', 'images');

const PRIMARY = '#0F172A';
const SECONDARY = '#2563EB';
const ACCENT = '#F59E0B';

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

/** A large-format landscape placeholder (properties, blog covers). */
function sceneSVG(seed, label, sublabel) {
  const s = hashSeed(seed);
  const angle = 20 + (s % 40);
  const cx = 60 + (s % 30);
  const cy = 20 + (s % 25);
  const iconRotate = s % 12;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="g${s}" x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform="rotate(${angle})">
      <stop offset="0%" stop-color="${PRIMARY}"/>
      <stop offset="55%" stop-color="${SECONDARY}"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
    <radialGradient id="glow${s}" cx="${cx}%" cy="${cy}%" r="65%">
      <stop offset="0%" stop-color="${ACCENT}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${ACCENT}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid${s}" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="800" height="600" fill="url(#g${s})"/>
  <rect width="800" height="600" fill="url(#glow${s})"/>
  <rect width="800" height="600" fill="url(#grid${s})"/>
  <g transform="translate(650,470) rotate(${iconRotate})" opacity="0.18">
    <rect x="-60" y="-60" width="120" height="120" rx="24" fill="none" stroke="#ffffff" stroke-width="3"/>
    <rect x="-32" y="-32" width="64" height="64" rx="14" fill="none" stroke="#ffffff" stroke-width="3"/>
  </g>
  <text x="56" y="520" font-family="Manrope, Arial, sans-serif" font-size="30" font-weight="800" fill="#ffffff" opacity="0.95">${escapeXml(label)}</text>
  ${sublabel ? `<text x="56" y="552" font-family="Inter, Arial, sans-serif" font-size="17" fill="#cbd5e1">${escapeXml(sublabel)}</text>` : ''}
  <g transform="translate(56,56)">
    <rect width="40" height="40" rx="10" fill="${ACCENT}"/>
    <text x="20" y="27" font-family="Manrope, Arial, sans-serif" font-size="16" font-weight="800" fill="${PRIMARY}" text-anchor="middle">AE</text>
  </g>
</svg>`;
}

/** A square avatar-style placeholder (testimonials) with initials. */
function avatarSVG(seed, name) {
  const s = hashSeed(seed);
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const hue = s % 360;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="a${s}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="hsl(${hue}, 55%, 28%)"/>
      <stop offset="100%" stop-color="${PRIMARY}"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" fill="url(#a${s})"/>
  <circle cx="100" cy="100" r="88" fill="none" stroke="${ACCENT}" stroke-opacity="0.5" stroke-width="2"/>
  <text x="100" y="116" font-family="Manrope, Arial, sans-serif" font-size="56" font-weight="800" fill="#ffffff" text-anchor="middle">${initials}</text>
</svg>`;
}

/** A compact landscape placeholder (industries). */
function industrySVG(seed, label) {
  const s = hashSeed(seed);
  const angle = (s % 180);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">
  <defs>
    <linearGradient id="i${s}" x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform="rotate(${angle})">
      <stop offset="0%" stop-color="${SECONDARY}"/>
      <stop offset="100%" stop-color="${PRIMARY}"/>
    </linearGradient>
  </defs>
  <rect width="480" height="270" fill="url(#i${s})"/>
  <circle cx="${80 + (s % 300)}" cy="${40 + (s % 150)}" r="90" fill="${ACCENT}" opacity="0.12"/>
  <text x="30" y="230" font-family="Manrope, Arial, sans-serif" font-size="22" font-weight="800" fill="#ffffff">${escapeXml(label)}</text>
</svg>`;
}

function escapeXml(str) {
  return String(str).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
}

function write(relPath, content) {
  const full = path.join(IMAGES_DIR, relPath);
  ensureDir(path.dirname(full));
  fs.writeFileSync(full, content, 'utf-8');
}

// ---------- Favicon ----------
write(
  'favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${PRIMARY}"/>
  <text x="32" y="42" font-family="Manrope, Arial, sans-serif" font-size="24" font-weight="800" fill="${ACCENT}" text-anchor="middle">AE</text>
</svg>`
);

// ---------- Default OG image ----------
write('og-default.svg', sceneSVG('og-default', 'AXIS ESTATE', 'Premium Commercial Real Estate — Jammu & Kashmir'));

// ---------- Properties ----------
const properties = require('../data/properties.json');
properties.forEach((p) => {
  const rel = p.image.replace('/images/', '');
  write(rel, sceneSVG(p.slug, p.category.toUpperCase(), p.location));
});
write('properties/placeholder.svg', sceneSVG('property-placeholder', 'COMMERCIAL SPACE', 'Jammu & Kashmir'));

// ---------- Blog ----------
const blogs = require('../data/blogs.json');
blogs.forEach((b) => {
  const rel = b.image.replace('/images/', '');
  write(rel, sceneSVG(b.slug, b.category.toUpperCase(), 'Axis Estate Insights'));
});
write('blog/placeholder.svg', sceneSVG('blog-placeholder', 'INSIGHTS', 'Axis Estate'));

// ---------- Testimonials ----------
const testimonials = require('../data/testimonials.json');
testimonials.forEach((t) => {
  const rel = t.image.replace('/images/', '');
  write(rel, avatarSVG(String(t.id), t.name));
});
write('testimonials/placeholder.svg', avatarSVG('testimonial-placeholder', 'A E'));

// ---------- Industries ----------
const industries = require('../data/industries.json');
industries.forEach((ind) => {
  const rel = ind.image.replace('/images/', '');
  write(rel, industrySVG(ind.id, ind.name));
});

console.log('[generate-placeholders] Done generating placeholder SVG images.');
