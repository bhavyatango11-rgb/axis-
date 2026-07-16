const config = require('../config');

/**
 * Builds a consistent meta/SEO object for a page, merging page-specific
 * overrides with sensible site-wide defaults. Consumed by views/partials/head.ejs.
 */
function buildMeta({
  title,
  description,
  path: urlPath = '/',
  image = '/images/og-default.svg',
  type = 'website',
  keywords = '',
  noindex = false,
  structuredData = null,
  breadcrumbs = null,
} = {}) {
  const fullTitle = title
    ? `${title} | ${config.siteName}`
    : `${config.siteName} | Premium Commercial Real Estate in Jammu & Kashmir`;

  const canonical = `${config.siteUrl}${urlPath === '/' ? '' : urlPath}`;
  const ogImage = image.startsWith('http') ? image : `${config.siteUrl}${image}`;

  return {
    title: fullTitle,
    description:
      description ||
      'AXIS ESTATE helps D2C brands, retail chains, restaurants, and national franchises find premium commercial properties for leasing and expansion across Jammu & Kashmir.',
    keywords:
      keywords ||
      'commercial real estate Jammu, retail leasing Jammu Kashmir, commercial property for lease, franchise expansion India, retail space Jammu',
    canonical,
    image: ogImage,
    type,
    noindex,
    siteName: config.siteName,
    structuredData,
    breadcrumbs,
  };
}

function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: config.company.name,
    image: `${config.siteUrl}/images/og-default.svg`,
    url: config.siteUrl,
    telephone: config.company.phone,
    email: config.company.email,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${config.company.address.line1}, ${config.company.address.line2}`,
      addressLocality: config.company.address.city,
      addressRegion: config.company.address.state,
      postalCode: config.company.address.zip,
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: config.company.geo.lat,
      longitude: config.company.geo.lng,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '10:00',
      closes: '19:00',
    },
    sameAs: Object.values(config.company.social),
  };
}

function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${config.siteUrl}${item.path}`,
    })),
  };
}

module.exports = { buildMeta, organizationSchema, breadcrumbSchema };
