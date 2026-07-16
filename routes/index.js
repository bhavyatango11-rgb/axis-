const express = require('express');
const router = express.Router();

router.use('/', require('./seo'));
router.use('/', require('./pages'));
router.use('/properties', require('./properties'));
router.use('/blog', require('./blog'));
router.use('/api', require('./contact'));
router.use('/admin', require('./admin'));

module.exports = router;
