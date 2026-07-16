const Property = require('../models/Property');
const { buildMeta, breadcrumbSchema } = require('../utils/seo');

const CATEGORIES = ['Retail', 'Office', 'Showroom', 'Warehouse', 'Investment'];

exports.list = (req, res) => {
  let properties = Property.all();

  const { category, purpose, location, sort, q } = req.query;

  if (category && CATEGORIES.includes(category)) {
    properties = properties.filter((p) => p.category === category);
  }
  if (purpose && ['Lease', 'Sale'].includes(purpose)) {
    properties = properties.filter((p) => p.purpose === purpose);
  }
  if (location) {
    properties = properties.filter((p) => p.location.toLowerCase().includes(location.toLowerCase()));
  }
  if (q) {
    const needle = q.toLowerCase();
    properties = properties.filter(
      (p) => p.title.toLowerCase().includes(needle) || p.location.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle)
    );
  }

  switch (sort) {
    case 'price-asc':
      properties = properties.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      properties = properties.sort((a, b) => b.price - a.price);
      break;
    case 'area-asc':
      properties = properties.sort((a, b) => a.area - b.area);
      break;
    case 'area-desc':
      properties = properties.sort((a, b) => b.area - a.area);
      break;
    case 'location':
      properties = properties.sort((a, b) => a.location.localeCompare(b.location));
      break;
    default:
      properties = properties.sort((a, b) => b.id - a.id);
  }

  res.render('properties', {
    meta: buildMeta({
      title: 'Featured Commercial Properties',
      description:
        'Browse verified commercial properties for lease and sale across Jammu & Kashmir — retail showrooms, offices, warehouses and investment-grade buildings.',
      path: '/properties',
      breadcrumbs: breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Properties', path: '/properties' }]),
    }),
    properties,
    categories: CATEGORIES,
    filters: { category: category || '', purpose: purpose || '', location: location || '', sort: sort || '', q: q || '' },
  });
};

exports.detail = (req, res, next) => {
  const property = Property.findOne((p) => p.slug === req.params.slug);
  if (!property) {
    const err = new Error('Property not found');
    err.status = 404;
    return next(err);
  }

  const related = Property.find((p) => p.category === property.category && p.id !== property.id).slice(0, 3);

  res.render('property-detail', {
    meta: buildMeta({
      title: property.seoTitle || property.title,
      description: property.seoDescription || property.description,
      path: `/properties/${property.slug}`,
      image: property.image,
      type: 'product',
      breadcrumbs: breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Properties', path: '/properties' },
        { name: property.title, path: `/properties/${property.slug}` },
      ]),
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: property.title,
        description: property.description,
        image: property.image,
        offers: {
          '@type': 'Offer',
          price: property.price,
          priceCurrency: 'INR',
          availability: property.status === 'Available' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        },
      },
    }),
    property,
    related,
  });
};
