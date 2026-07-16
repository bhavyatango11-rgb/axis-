const Blog = require('../models/Blog');
const { buildMeta, breadcrumbSchema } = require('../utils/seo');

const PAGE_SIZE = 6;

exports.list = (req, res) => {
  let posts = Blog.find((b) => b.published).sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  const { q, category } = req.query;
  if (q) {
    const needle = q.toLowerCase();
    posts = posts.filter(
      (p) => p.title.toLowerCase().includes(needle) || p.excerpt.toLowerCase().includes(needle) || p.tags.some((t) => t.toLowerCase().includes(needle))
    );
  }
  if (category) {
    posts = posts.filter((p) => p.category === category);
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const totalPages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = posts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const categories = [...new Set(Blog.find((b) => b.published).map((b) => b.category))];

  res.render('blog', {
    meta: buildMeta({
      title: 'Commercial Real Estate Insights & Blog',
      description:
        'Market insights, expansion strategy and leasing advice for brands and investors navigating commercial real estate in Jammu & Kashmir.',
      path: '/blog',
      breadcrumbs: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }]),
    }),
    posts: paginated,
    categories,
    filters: { q: q || '', category: category || '' },
    pagination: { currentPage, totalPages },
  });
};

exports.detail = (req, res, next) => {
  const post = Blog.findOne((b) => b.slug === req.params.slug && b.published);
  if (!post) {
    const err = new Error('Article not found');
    err.status = 404;
    return next(err);
  }

  const related = Blog.find((b) => b.published && b.category === post.category && b.id !== post.id).slice(0, 3);

  res.render('blog-detail', {
    meta: buildMeta({
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      path: `/blog/${post.slug}`,
      image: post.image,
      type: 'article',
      breadcrumbs: breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: post.title, path: `/blog/${post.slug}` },
      ]),
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.excerpt,
        image: post.image,
        author: { '@type': 'Person', name: post.author },
        datePublished: post.publishedAt,
      },
    }),
    post,
    related,
  });
};
