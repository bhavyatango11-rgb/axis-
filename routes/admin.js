const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const adminController = require('../controllers/adminController');
const { requireAdmin, redirectIfAdmin } = require('../middleware/auth');
const { loginValidation, propertyValidation, blogValidation } = require('../middleware/validators');
const { loginLimiter } = require('../middleware/rateLimiter');
const { uploadPropertyImage, uploadBlogImage, uploadTestimonialImage } = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');

// ---------- Auth ----------
router.get('/login', redirectIfAdmin, authController.getLogin);
router.post('/login', redirectIfAdmin, loginLimiter, loginValidation, asyncHandler(authController.postLogin));
router.post('/logout', authController.postLogout);

// Everything below requires an authenticated admin session.
router.use(requireAdmin);

router.get('/', (req, res) => res.redirect('/admin/dashboard'));
router.get('/dashboard', adminController.dashboard);

// Properties
router.get('/properties', adminController.listProperties);
router.get('/properties/new', adminController.newPropertyForm);
router.post('/properties/new', uploadPropertyImage.single('image'), propertyValidation, asyncHandler(adminController.createProperty));
router.get('/properties/:id/edit', asyncHandler(adminController.editPropertyForm));
router.post('/properties/:id/edit', uploadPropertyImage.single('image'), propertyValidation, asyncHandler(adminController.updateProperty));
router.post('/properties/:id/delete', asyncHandler(adminController.deleteProperty));

// Blogs
router.get('/blogs', adminController.listBlogs);
router.get('/blogs/new', adminController.newBlogForm);
router.post('/blogs/new', uploadBlogImage.single('image'), blogValidation, asyncHandler(adminController.createBlog));
router.get('/blogs/:id/edit', asyncHandler(adminController.editBlogForm));
router.post('/blogs/:id/edit', uploadBlogImage.single('image'), blogValidation, asyncHandler(adminController.updateBlog));
router.post('/blogs/:id/delete', asyncHandler(adminController.deleteBlog));

// Testimonials
router.get('/testimonials', adminController.listTestimonials);
router.get('/testimonials/new', adminController.newTestimonialForm);
router.post('/testimonials/new', uploadTestimonialImage.single('image'), asyncHandler(adminController.createTestimonial));
router.get('/testimonials/:id/edit', asyncHandler(adminController.editTestimonialForm));
router.post('/testimonials/:id/edit', uploadTestimonialImage.single('image'), asyncHandler(adminController.updateTestimonial));
router.post('/testimonials/:id/delete', asyncHandler(adminController.deleteTestimonial));

// FAQs
router.get('/faqs', adminController.listFaqs);
router.get('/faqs/new', adminController.newFaqForm);
router.post('/faqs/new', asyncHandler(adminController.createFaq));
router.get('/faqs/:id/edit', asyncHandler(adminController.editFaqForm));
router.post('/faqs/:id/edit', asyncHandler(adminController.updateFaq));
router.post('/faqs/:id/delete', asyncHandler(adminController.deleteFaq));

// Leads
router.get('/leads', adminController.listLeads);
router.post('/leads/:id/status', asyncHandler(adminController.updateLeadStatus));
router.post('/leads/:id/delete', asyncHandler(adminController.deleteLead));

// Settings
router.get('/settings', adminController.getSettings);
router.post('/settings', adminController.updateSettings);

module.exports = router;
