const config = require('../config');
const { buildMeta, organizationSchema, breadcrumbSchema } = require('../utils/seo');
const Property = require('../models/Property');
const Blog = require('../models/Blog');
const Testimonial = require('../models/Testimonial');
const FAQ = require('../models/FAQ');
const Stats = require('../models/Stats');
const services = require('../data/services.json');
const industries = require('../data/industries.json');
const process_ = require('../data/process.json');
const about = require('../data/about.json');

exports.home = (req, res) => {
  const featuredProperties = Property.find((p) => p.featured).slice(0, 6);
  const featuredTestimonials = Testimonial.find((t) => t.featured).slice(0, 6);
  const latestBlogs = Blog.find((b) => b.published)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, 3);
  const stats = Stats.get();

  res.render('index', {
    meta: buildMeta({
      title: null,
      description:
        "Axis Estate helps brands discover high-potential commercial properties for retail expansion across Jammu & Kashmir. Explore verified retail, office, warehouse and investment properties.",
      path: '/',
      structuredData: organizationSchema(),
    }),
    featuredProperties,
    featuredTestimonials,
    latestBlogs,
    stats,
    industries: industries.slice(0, 12),
    services: services.slice(0, 6),
  });
};

exports.about = (req, res) => {
  res.render('about', {
    meta: buildMeta({
      title: 'About Us',
      description:
        "Learn about AXIS ESTATE's mission, vision and values as Jammu & Kashmir's leading commercial real estate advisory firm for national brand expansion.",
      path: '/about',
      breadcrumbs: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]),
    }),
    about,
  });
};

exports.services = (req, res) => {
  res.render('services', {
    meta: buildMeta({
      title: 'Services',
      description:
        'From commercial leasing and site selection to lease negotiation and investment advisory — explore the full range of services AXIS ESTATE offers brands and property owners.',
      path: '/services',
      breadcrumbs: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }]),
    }),
    services,
  });
};

exports.industries = (req, res) => {
  res.render('industries', {
    meta: buildMeta({
      title: 'Industries We Serve',
      description:
        'AXIS ESTATE serves 20+ business categories including restaurants, fashion, healthcare, banks, fitness, D2C brands and franchise chains across Jammu & Kashmir.',
      path: '/industries',
      breadcrumbs: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Industries', path: '/industries' }]),
    }),
    industries,
  });
};

exports.whyChooseUs = (req, res) => {
  const stats = Stats.get();
  res.render('why-choose-us', {
    meta: buildMeta({
      title: 'Why Choose Axis Estate',
      description:
        'Professional advisors, verified listings, local market expertise and end-to-end assistance — discover why brands trust AXIS ESTATE for commercial real estate in J&K.',
      path: '/why-choose-us',
      breadcrumbs: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Why Choose Us', path: '/why-choose-us' }]),
    }),
    whyAxis: about.whyAxis,
    stats,
  });
};

exports.process = (req, res) => {
  res.render('process', {
    meta: buildMeta({
      title: 'Our Process',
      description:
        'From discovery to handover — explore the structured 8-step process AXIS ESTATE follows for every commercial leasing and acquisition mandate.',
      path: '/process',
      breadcrumbs: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Process', path: '/process' }]),
    }),
    steps: process_,
  });
};

exports.testimonials = (req, res) => {
  const all = Testimonial.all();
  res.render('testimonials', {
    meta: buildMeta({
      title: 'Client Testimonials',
      description:
        'Hear from national brands, franchise operators and property owners who have partnered with AXIS ESTATE for commercial real estate in Jammu & Kashmir.',
      path: '/testimonials',
      breadcrumbs: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Testimonials', path: '/testimonials' }]),
    }),
    testimonials: all,
  });
};

exports.faq = (req, res) => {
  const faqs = FAQ.all().sort((a, b) => a.order - b.order);
  const grouped = faqs.reduce((acc, f) => {
    acc[f.category] = acc[f.category] || [];
    acc[f.category].push(f);
    return acc;
  }, {});

  res.render('faq', {
    meta: buildMeta({
      title: 'Frequently Asked Questions',
      description:
        'Answers to common questions about leasing, site selection, investment advisory and working with AXIS ESTATE in Jammu & Kashmir.',
      path: '/faq',
      breadcrumbs: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }]),
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    }),
    grouped,
  });
};

exports.privacyPolicy = (req, res) => {
  res.render('privacy-policy', {
    meta: buildMeta({
      title: 'Privacy Policy',
      description: "Read AXIS ESTATE's privacy policy to understand how we collect, use and protect your personal information.",
      path: '/privacy-policy',
    }),
  });
};

exports.terms = (req, res) => {
  res.render('terms', {
    meta: buildMeta({
      title: 'Terms of Service',
      description: "Read AXIS ESTATE's terms of service governing the use of our website and advisory services.",
      path: '/terms',
    }),
  });
};

exports.contactPage = (req, res) => {
  res.render('contact', {
    meta: buildMeta({
      title: 'Contact Us',
      description:
        'Get in touch with AXIS ESTATE for commercial leasing, site selection or investment advisory in Jammu & Kashmir. Visit our Janipur Colony office or send an enquiry.',
      path: '/contact',
      breadcrumbs: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
      structuredData: organizationSchema(),
    }),
    company: config.company,
    submitted: req.query.submitted === '1',
    presetProperty: req.query.property || '',
    presetService: req.query.service || '',
  });
};
