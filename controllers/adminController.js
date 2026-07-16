const { validationResult } = require('express-validator');
const sanitizeHtml = require('sanitize-html');

const Property = require('../models/Property');
const Blog = require('../models/Blog');
const Testimonial = require('../models/Testimonial');
const FAQ = require('../models/FAQ');
const Lead = require('../models/Lead');
const Stats = require('../models/Stats');
const slugify = require('../utils/slugify');

const layout = 'admin/layout';

function uploadedPath(file, folder) {
  return file ? `/uploads/${folder}/${file.filename}` : null;
}

// ---------- Dashboard ----------

exports.dashboard = (req, res) => {
  const properties = Property.all();
  const blogs = Blog.all();
  const leads = Lead.all();
  const testimonials = Testimonial.all();

  const recentLeads = [...leads].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8);

  res.render('admin/dashboard', {
    layout,
    title: 'Dashboard',
    counts: {
      properties: properties.length,
      availableProperties: properties.filter((p) => p.status === 'Available').length,
      blogs: blogs.length,
      testimonials: testimonials.length,
      leads: leads.length,
      newLeads: leads.filter((l) => l.status === 'New').length,
    },
    recentLeads,
  });
};

// ---------- Properties ----------

exports.listProperties = (req, res) => {
  res.render('admin/properties', { layout, title: 'Properties', properties: Property.all().sort((a, b) => b.id - a.id) });
};

exports.newPropertyForm = (req, res) => {
  res.render('admin/property-form', { layout, title: 'Add Property', property: {}, isEdit: false, errors: [] });
};

exports.createProperty = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('admin/property-form', {
      layout,
      title: 'Add Property',
      property: req.body,
      isEdit: false,
      errors: errors.array(),
    });
  }

  const body = req.body;
  const image = uploadedPath(req.file, 'properties') || body.imageUrl || '/images/properties/placeholder.svg';

  await Property.create({
    title: body.title,
    slug: slugify(body.title),
    category: body.category,
    purpose: body.purpose,
    location: body.location,
    area: Number(body.area),
    areaUnit: body.areaUnit || 'sq.ft.',
    price: Number(body.price),
    priceUnit: body.priceUnit || 'per month',
    frontage: body.frontage || 'N/A',
    floor: body.floor || 'N/A',
    status: body.status || 'Available',
    featured: body.featured === 'on',
    image,
    description: body.description,
    amenities: (body.amenities || '').split(',').map((s) => s.trim()).filter(Boolean),
    idealFor: (body.idealFor || '').split(',').map((s) => s.trim()).filter(Boolean),
    seoTitle: body.seoTitle || '',
    seoDescription: body.seoDescription || '',
  });

  req.flash('success', 'Property created successfully.');
  res.redirect('/admin/properties');
};

exports.editPropertyForm = (req, res, next) => {
  const property = Property.findById(req.params.id);
  if (!property) return next(Object.assign(new Error('Property not found'), { status: 404 }));
  res.render('admin/property-form', { layout, title: 'Edit Property', property, isEdit: true, errors: [] });
};

exports.updateProperty = async (req, res, next) => {
  const property = Property.findById(req.params.id);
  if (!property) return next(Object.assign(new Error('Property not found'), { status: 404 }));

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('admin/property-form', {
      layout,
      title: 'Edit Property',
      property: { ...property, ...req.body },
      isEdit: true,
      errors: errors.array(),
    });
  }

  const body = req.body;
  const image = uploadedPath(req.file, 'properties') || body.imageUrl || property.image;

  await Property.update(req.params.id, {
    title: body.title,
    slug: slugify(body.title),
    category: body.category,
    purpose: body.purpose,
    location: body.location,
    area: Number(body.area),
    areaUnit: body.areaUnit || 'sq.ft.',
    price: Number(body.price),
    priceUnit: body.priceUnit || 'per month',
    frontage: body.frontage || 'N/A',
    floor: body.floor || 'N/A',
    status: body.status || 'Available',
    featured: body.featured === 'on',
    image,
    description: body.description,
    amenities: (body.amenities || '').split(',').map((s) => s.trim()).filter(Boolean),
    idealFor: (body.idealFor || '').split(',').map((s) => s.trim()).filter(Boolean),
    seoTitle: body.seoTitle || '',
    seoDescription: body.seoDescription || '',
  });

  req.flash('success', 'Property updated successfully.');
  res.redirect('/admin/properties');
};

exports.deleteProperty = async (req, res) => {
  await Property.delete(req.params.id);
  req.flash('success', 'Property deleted.');
  res.redirect('/admin/properties');
};

// ---------- Blogs ----------

exports.listBlogs = (req, res) => {
  res.render('admin/blogs', { layout, title: 'Blog Posts', blogs: Blog.all().sort((a, b) => b.id - a.id) });
};

exports.newBlogForm = (req, res) => {
  res.render('admin/blog-form', { layout, title: 'Add Blog Post', blog: {}, isEdit: false, errors: [] });
};

exports.createBlog = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('admin/blog-form', { layout, title: 'Add Blog Post', blog: req.body, isEdit: false, errors: errors.array() });
  }

  const body = req.body;
  const image = uploadedPath(req.file, 'blogs') || body.imageUrl || '/images/blog/placeholder.svg';

  await Blog.create({
    title: body.title,
    slug: slugify(body.title),
    category: body.category,
    author: body.author || 'AXIS ESTATE Team',
    authorRole: body.authorRole || '',
    image,
    excerpt: body.excerpt,
    content: sanitizeHtml(body.content, { allowedTags: sanitizeHtml.defaults.allowedTags.concat(['h2', 'h3']) }),
    tags: (body.tags || '').split(',').map((s) => s.trim()).filter(Boolean),
    published: body.published === 'on',
    publishedAt: new Date().toISOString(),
    seoTitle: body.seoTitle || '',
    seoDescription: body.seoDescription || '',
  });

  req.flash('success', 'Blog post created successfully.');
  res.redirect('/admin/blogs');
};

exports.editBlogForm = (req, res, next) => {
  const blog = Blog.findById(req.params.id);
  if (!blog) return next(Object.assign(new Error('Blog post not found'), { status: 404 }));
  res.render('admin/blog-form', { layout, title: 'Edit Blog Post', blog, isEdit: true, errors: [] });
};

exports.updateBlog = async (req, res, next) => {
  const blog = Blog.findById(req.params.id);
  if (!blog) return next(Object.assign(new Error('Blog post not found'), { status: 404 }));

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('admin/blog-form', { layout, title: 'Edit Blog Post', blog: { ...blog, ...req.body }, isEdit: true, errors: errors.array() });
  }

  const body = req.body;
  const image = uploadedPath(req.file, 'blogs') || body.imageUrl || blog.image;

  await Blog.update(req.params.id, {
    title: body.title,
    slug: slugify(body.title),
    category: body.category,
    author: body.author || 'AXIS ESTATE Team',
    authorRole: body.authorRole || '',
    image,
    excerpt: body.excerpt,
    content: sanitizeHtml(body.content, { allowedTags: sanitizeHtml.defaults.allowedTags.concat(['h2', 'h3']) }),
    tags: (body.tags || '').split(',').map((s) => s.trim()).filter(Boolean),
    published: body.published === 'on',
    seoTitle: body.seoTitle || '',
    seoDescription: body.seoDescription || '',
  });

  req.flash('success', 'Blog post updated successfully.');
  res.redirect('/admin/blogs');
};

exports.deleteBlog = async (req, res) => {
  await Blog.delete(req.params.id);
  req.flash('success', 'Blog post deleted.');
  res.redirect('/admin/blogs');
};

// ---------- Testimonials ----------

exports.listTestimonials = (req, res) => {
  res.render('admin/testimonials', { layout, title: 'Testimonials', testimonials: Testimonial.all().sort((a, b) => b.id - a.id) });
};

exports.newTestimonialForm = (req, res) => {
  res.render('admin/testimonial-form', { layout, title: 'Add Testimonial', testimonial: {}, isEdit: false, errors: [] });
};

exports.createTestimonial = async (req, res) => {
  const body = req.body;
  if (!body.name || !body.quote) {
    req.flash('error', 'Name and quote are required.');
    return res.redirect('/admin/testimonials/new');
  }
  const image = uploadedPath(req.file, 'testimonials') || body.imageUrl || '/images/testimonials/placeholder.svg';

  await Testimonial.create({
    name: body.name,
    designation: body.designation || '',
    company: body.company || '',
    rating: Number(body.rating) || 5,
    image,
    quote: body.quote,
    featured: body.featured === 'on',
  });

  req.flash('success', 'Testimonial added successfully.');
  res.redirect('/admin/testimonials');
};

exports.editTestimonialForm = (req, res, next) => {
  const testimonial = Testimonial.findById(req.params.id);
  if (!testimonial) return next(Object.assign(new Error('Testimonial not found'), { status: 404 }));
  res.render('admin/testimonial-form', { layout, title: 'Edit Testimonial', testimonial, isEdit: true, errors: [] });
};

exports.updateTestimonial = async (req, res, next) => {
  const testimonial = Testimonial.findById(req.params.id);
  if (!testimonial) return next(Object.assign(new Error('Testimonial not found'), { status: 404 }));

  const body = req.body;
  const image = uploadedPath(req.file, 'testimonials') || body.imageUrl || testimonial.image;

  await Testimonial.update(req.params.id, {
    name: body.name,
    designation: body.designation || '',
    company: body.company || '',
    rating: Number(body.rating) || 5,
    image,
    quote: body.quote,
    featured: body.featured === 'on',
  });

  req.flash('success', 'Testimonial updated successfully.');
  res.redirect('/admin/testimonials');
};

exports.deleteTestimonial = async (req, res) => {
  await Testimonial.delete(req.params.id);
  req.flash('success', 'Testimonial deleted.');
  res.redirect('/admin/testimonials');
};

// ---------- FAQs ----------

exports.listFaqs = (req, res) => {
  res.render('admin/faqs', { layout, title: 'FAQs', faqs: FAQ.all().sort((a, b) => a.order - b.order) });
};

exports.newFaqForm = (req, res) => {
  res.render('admin/faq-form', { layout, title: 'Add FAQ', faq: {}, isEdit: false });
};

exports.createFaq = async (req, res) => {
  const body = req.body;
  if (!body.question || !body.answer) {
    req.flash('error', 'Question and answer are required.');
    return res.redirect('/admin/faqs/new');
  }

  await FAQ.create({
    question: body.question,
    answer: body.answer,
    category: body.category || 'General',
    order: Number(body.order) || FAQ.all().length + 1,
  });

  req.flash('success', 'FAQ added successfully.');
  res.redirect('/admin/faqs');
};

exports.editFaqForm = (req, res, next) => {
  const faq = FAQ.findById(req.params.id);
  if (!faq) return next(Object.assign(new Error('FAQ not found'), { status: 404 }));
  res.render('admin/faq-form', { layout, title: 'Edit FAQ', faq, isEdit: true });
};

exports.updateFaq = async (req, res, next) => {
  const faq = FAQ.findById(req.params.id);
  if (!faq) return next(Object.assign(new Error('FAQ not found'), { status: 404 }));

  const body = req.body;
  await FAQ.update(req.params.id, {
    question: body.question,
    answer: body.answer,
    category: body.category || 'General',
    order: Number(body.order) || faq.order,
  });

  req.flash('success', 'FAQ updated successfully.');
  res.redirect('/admin/faqs');
};

exports.deleteFaq = async (req, res) => {
  await FAQ.delete(req.params.id);
  req.flash('success', 'FAQ deleted.');
  res.redirect('/admin/faqs');
};

// ---------- Leads ----------

exports.listLeads = (req, res) => {
  const leads = Lead.all().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.render('admin/leads', { layout, title: 'Leads', leads });
};

exports.updateLeadStatus = async (req, res) => {
  await Lead.update(req.params.id, { status: req.body.status });
  req.flash('success', 'Lead status updated.');
  res.redirect('/admin/leads');
};

exports.deleteLead = async (req, res) => {
  await Lead.delete(req.params.id);
  req.flash('success', 'Lead deleted.');
  res.redirect('/admin/leads');
};

// ---------- Settings (Homepage Statistics & SEO) ----------

exports.getSettings = (req, res) => {
  res.render('admin/settings', { layout, title: 'Settings', stats: Stats.get() });
};

exports.updateSettings = (req, res) => {
  const body = req.body;
  Stats.set({
    commercialSpaces: Number(body.commercialSpaces) || 0,
    businessCategories: Number(body.businessCategories) || 0,
    citiesCovered: Number(body.citiesCovered) || 0,
    brandsServed: Number(body.brandsServed) || 0,
    sqftTransacted: Number(body.sqftTransacted) || 0,
    yearsExperience: Number(body.yearsExperience) || 0,
  });
  req.flash('success', 'Homepage statistics updated.');
  res.redirect('/admin/settings');
};
