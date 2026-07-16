/**
 * Copies the browser-ready builds of our frontend libraries (GSAP, Swiper, Lucide)
 * from node_modules into public/vendor, so the site self-hosts its JS/CSS assets
 * instead of depending on a third-party CDN at runtime.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const VENDOR_DIR = path.join(ROOT, 'public', 'vendor');

const FILES = [
  { from: 'gsap/dist/gsap.min.js', to: 'gsap/gsap.min.js' },
  { from: 'gsap/dist/ScrollTrigger.min.js', to: 'gsap/ScrollTrigger.min.js' },
  { from: 'swiper/swiper-bundle.min.js', to: 'swiper/swiper-bundle.min.js' },
  { from: 'swiper/swiper-bundle.min.css', to: 'swiper/swiper-bundle.min.css' },
  { from: 'lucide/dist/umd/lucide.min.js', to: 'lucide/lucide.min.js' },
];

let copied = 0;
let skipped = 0;

for (const file of FILES) {
  const src = path.join(ROOT, 'node_modules', file.from);
  const dest = path.join(VENDOR_DIR, file.to);

  if (!fs.existsSync(src)) {
    console.warn(`[copy-vendor] Skipped (not found): ${file.from}`);
    skipped += 1;
    continue;
  }

  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  copied += 1;
}

console.log(`[copy-vendor] Done. Copied ${copied} file(s), skipped ${skipped}.`);
