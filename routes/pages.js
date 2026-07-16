const express = require('express');
const router = express.Router();
const pageController = require('../controllers/pageController');

router.get('/', pageController.home);
router.get('/about', pageController.about);
router.get('/services', pageController.services);
router.get('/industries', pageController.industries);
router.get('/why-choose-us', pageController.whyChooseUs);
router.get('/process', pageController.process);
router.get('/testimonials', pageController.testimonials);
router.get('/faq', pageController.faq);
router.get('/contact', pageController.contactPage);
router.get('/privacy-policy', pageController.privacyPolicy);
router.get('/terms', pageController.terms);

module.exports = router;
