const { Store } = require('../utils/jsonStore');

module.exports = new Store('stats', {
  commercialSpaces: 100,
  businessCategories: 20,
  citiesCovered: 5,
  brandsServed: 60,
  sqftTransacted: 750000,
  yearsExperience: 8,
});
