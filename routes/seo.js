const express = require('express');
const router = express.Router();
const config = require('../config');
const Property = require('../models/Property');
const Blog = require('../models/Blog');

const STATIC_PAGES = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/about', priority: '0.8', changefreq: 'monthly' },
  { path: '/services', priority: '0.9', changefreq: 'monthly' },
  { path: '/industries', priority: '0.9', changefreq: 'monthly' },
  { path: '/properties', priority: '0.9', changefreq: 'daily' },
  { path: '/why-choose-us', priority: '0.7', changefreq: 'monthly' },
  { path: '/process', priority: '0.7', changefreq: 'monthly' },
  { path: '/testimonials', priority: '0.6', changefreq: 'weekly' },
  { path: '/faq', priority: '0.6', changefreq: 'monthly' },
  { path: '/blog', priority: '0.8', changefreq: 'daily' },
  { path: '/contact', priority: '0.8', changefreq: 'yearly' },
];

router.get('/sitemap.xml', (req, res) => {
  const properties = Property.all();
  const posts = Blog.find((b) => b.published);

  const urls = [
    ...STATIC_PAGES.map((p) => ({ loc: p.path, priority: p.priority, changefreq: p.changefreq })),
    ...properties.map((p) => ({ loc: `/properties/${p.slug}`, priority: '0.7', changefreq: 'weekly', lastmod: p.updatedAt })),
    ...posts.map((p) => ({ loc: `/blog/${p.slug}`, priority: '0.6', changefreq: 'monthly', lastmod: p.updatedAt })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (u) => `  <url>
    <loc>${config.siteUrl}${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${u.lastmod ? `\n    <lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}
  </url>`
    ),
    '</urlset>',
  ].join('\n');

  res.header('Content-Type', 'application/xml');
  res.send(xml);
});

router.get('/robots.txt', (req, res) => {
  const txt = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api',
    '',
    `Sitemap: ${config.siteUrl}/sitemap.xml`,
  ].join('\n');
  res.type('text/plain').send(txt);
});

module.exports = router;
